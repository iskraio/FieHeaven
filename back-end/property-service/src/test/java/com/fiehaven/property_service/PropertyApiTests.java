package com.fiehaven.property_service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.fiehaven.property_service.client.UserClient;
import com.fiehaven.property_service.client.UserInfo;
import com.fiehaven.property_service.config.SampleDataLoader;
import com.fiehaven.property_service.entity.Property;
import com.fiehaven.property_service.entity.PropertyStatus;
import com.fiehaven.property_service.repository.PropertyRepo;
import com.fiehaven.property_service.services.ImageStorageService;

import feign.FeignException;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PropertyApiTests {

    private static final UUID OWNER = UUID.randomUUID();
    private static final UUID OTHER_USER = UUID.randomUUID();
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 1, 2, 3};
    private static final byte[] JPG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 1, 2, 3};

    @Autowired
    private MockMvc mvc;
    @Autowired
    private PropertyRepo propertyRepo;
    @Autowired
    private ImageStorageService imageStorageService;

    @MockitoBean
    private UserClient userClient;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    private List<String> photos;

    @BeforeEach
    void setUp() throws Exception {
        propertyRepo.deleteAll();
        subscriptionEnds(LocalDateTime.now().plusDays(10));
        photos = imageStorageService.saveImages(List.of(
                photo("a.png", PNG), photo("b.png", PNG), photo("c.jpg", JPG), photo("d.jpg", JPG)));
    }

    @Test
    void loginIsRequired() throws Exception {
        mvc.perform(get("/api/properties"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Please log in."));
        mvc.perform(multipart("/api/properties/images").file(photo("a.png", PNG)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void publishUsesOwnerFromTokenAndIgnoresOwnerAndStatusInBody() throws Exception {
        String body = body().replaceFirst("\\{",
                "{\"ownerId\":\"" + OTHER_USER + "\",\"status\":\"rented\",");

        mvc.perform(publish(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ownerId").value(OWNER.toString()))
                .andExpect(jsonPath("$.status").value("available"))
                .andExpect(jsonPath("$.pricePer").value("month"))
                .andExpect(jsonPath("$.images[0]").value(photos.get(0)))
                .andExpect(jsonPath("$.images", hasSize(4)));
    }

    @Test
    void expiredOrMissingSubscriptionCannotBrowseOrPublish() throws Exception {
        for (LocalDateTime end : new LocalDateTime[] {null, LocalDateTime.now().minusMinutes(1)}) {
            subscriptionEnds(end);
            mvc.perform(get("/api/properties").with(user(OWNER))).andExpect(status().isForbidden());
            mvc.perform(publish(body())).andExpect(status().isForbidden());
        }
        assertThat(propertyRepo.count()).isZero();
    }

    @Test
    void graceAccessLetsOwnerSeeAndEditOwnHomes() throws Exception {
        UUID id = savedHome();
        subscriptionEnds(LocalDateTime.now().minusDays(1));

        mvc.perform(get("/api/properties/mine").with(user(OWNER)))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/properties/" + id).with(user(OWNER))).andExpect(status().isOk());
        mvc.perform(get("/api/properties/" + id).with(user(OTHER_USER))).andExpect(status().isForbidden());
        mvc.perform(edit(id, OWNER, body().replace("1850", "1900")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.price").value(1900));
    }

    @Test
    void onlyTheOwnerCanEdit() throws Exception {
        UUID id = savedHome();
        mvc.perform(edit(id, OTHER_USER, body())).andExpect(status().isForbidden());
        mvc.perform(edit(UUID.randomUUID(), OWNER, body())).andExpect(status().isNotFound());
    }

    @Test
    void editingCanReorderPhotos() throws Exception {
        UUID id = savedHome();
        photos = photos.reversed();
        mvc.perform(edit(id, OWNER, body())).andExpect(status().isOk());
        mvc.perform(get("/api/properties/" + id).with(user(OWNER)))
                .andExpect(jsonPath("$.images[0]").value(photos.get(0)))
                .andExpect(jsonPath("$.images[3]").value(photos.get(3)));
    }

    @Test
    void userServiceDownDoesNotLetUsersThrough() throws Exception {
        when(userClient.getCurrentUser(anyString())).thenThrow(mock(FeignException.class));
        mvc.perform(get("/api/properties").with(user(OWNER))).andExpect(status().isServiceUnavailable());
    }

    @ParameterizedTest
    @CsvSource({
            "6.6713, 51.5",             // latitude outside Ghana
            "-1.5596, null",            // no longitude
            "AK-039-5028, Kumasi",      // wrong GPS address
            "1850, 0",                  // no rent
            "Apartment, Castle",        // unknown type
            "month, week"               // unknown rent period
    })
    void wrongDetailsAreRejected(String good, String bad) throws Exception {
        mvc.perform(publish(body().replace(good, bad)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void wrongPhotosAreRejected() throws Exception {
        List<String> good = photos;

        photos = good.subList(0, 3);
        mvc.perform(publish(body())).andExpect(status().isBadRequest());

        photos = List.of(good.get(0), good.get(0), good.get(0), good.get(0));
        mvc.perform(publish(body())).andExpect(status().isBadRequest());

        photos = List.of(good.get(0), good.get(1), good.get(2), "/uploads/../../pom.xml");
        mvc.perform(publish(body())).andExpect(status().isBadRequest());
    }

    @Test
    void uploadedPhotoCanBeOpenedWithoutLogin() throws Exception {
        mvc.perform(multipart("/api/properties/images").file(photo("a.png", PNG)).with(user(OWNER)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.images", hasSize(1)));
        mvc.perform(get(photos.get(0)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(PNG));
    }

    @Test
    void fakeImageIsRejected() throws Exception {
        mvc.perform(multipart("/api/properties/images")
                        .file(photo("fake.png", "<script>".getBytes())).with(user(OWNER)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Photos must be PNG or JPG."));
    }

    @Test
    void browseFiltersAndHidesRentedHomes() throws Exception {
        UUID id = savedHome();

        mvc.perform(get("/api/properties").with(user(OTHER_USER))
                        .param("area", "ayeduase").param("propertyType", "Apartment")
                        .param("minPrice", "1000").param("maxPrice", "1850").param("bedrooms", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.page.totalElements").value(1));
        mvc.perform(get("/api/properties").with(user(OTHER_USER)).param("maxPrice", "100"))
                .andExpect(jsonPath("$.content", hasSize(0)));

        Property home = propertyRepo.findById(id).orElseThrow();
        home.setStatus(PropertyStatus.RENTED);
        // Load a fresh copy of the photos, because they are read separately
        home.setImages(new java.util.ArrayList<>(photos));
        propertyRepo.save(home);
        mvc.perform(get("/api/properties").with(user(OTHER_USER)))
                .andExpect(jsonPath("$.content", hasSize(0)));
    }

    @Test
    void sampleHomesAreAddedOnce() {
        SampleDataLoader loader = new SampleDataLoader(propertyRepo);
        loader.run();
        loader.run();
        assertThat(propertyRepo.count()).isEqualTo(6);
    }

    private UUID savedHome() throws Exception {
        mvc.perform(publish(body())).andExpect(status().isCreated());
        return propertyRepo.findAll().get(0).getId();
    }

    private org.springframework.test.web.servlet.RequestBuilder publish(String body) {
        return post("/api/properties").with(user(OWNER)).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private org.springframework.test.web.servlet.RequestBuilder edit(UUID id, UUID user, String body) {
        return put("/api/properties/" + id).with(user(user)).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private RequestPostProcessor user(UUID id) {
        return jwt().jwt(token -> token.subject(id.toString()));
    }

    private void subscriptionEnds(LocalDateTime end) {
        UserInfo info = new UserInfo();
        info.setSubscriptionExpiresAt(end);
        when(userClient.getCurrentUser(anyString())).thenReturn(info);
    }

    private static MockMultipartFile photo(String name, byte[] content) {
        return new MockMultipartFile("images", name, "image/png", content);
    }

    private String body() {
        return """
                {"title":"The Ayeduase Executive Court","description":"Tiled flat with a water tank.",
                 "price":1850,"pricePer":"month","propertyType":"Apartment","bedrooms":2,"bathrooms":2,
                 "ghanaPostGps":"AK-039-5028","area":"Ayeduase","latitude":6.6713,"longitude":-1.5596,
                 "images":["%s"]}""".formatted(String.join("\",\"", photos));
    }
}
