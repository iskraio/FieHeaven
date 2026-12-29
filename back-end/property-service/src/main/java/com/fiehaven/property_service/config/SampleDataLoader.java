package com.fiehaven.property_service.config;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.fiehaven.property_service.entity.PricePer;
import com.fiehaven.property_service.entity.Property;
import com.fiehaven.property_service.entity.PropertyStatus;
import com.fiehaven.property_service.repository.PropertyRepo;

// Adds the front end's sample homes. Runs only with the "dev" profile, on an empty table.
// The owners are made-up ids, so they do not exist in user-service.
@Component
@Profile("dev")
public class SampleDataLoader implements CommandLineRunner {

    private static final UUID AMA = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final UUID KWAME = UUID.fromString("00000000-0000-0000-0000-000000000002");
    private static final UUID EFUA = UUID.fromString("00000000-0000-0000-0000-000000000003");

    private final PropertyRepo propertyRepo;

    public SampleDataLoader(PropertyRepo propertyRepo) {
        this.propertyRepo = propertyRepo;
    }

    @Override
    public void run(String... args) {

        if (propertyRepo.count() > 0) {
            return;
        }

        propertyRepo.saveAll(List.of(
                home(AMA, "The Ayeduase Executive Court", "Ayeduase", "Apartment", 2, 2, 1850,
                        PropertyStatus.AVAILABLE, "AK-039-5028", 6.6713, -1.5596,
                        "Tiled 2-bedroom flat with a fitted kitchen, water tank and prepaid meter. 10 minutes' walk to KNUST.",
                        "living-1", "bedroom-2", "dining-1", "living-3"),
                home(AMA, "Kentinkrono Olive Residence", "Kentinkrono", "Apartment", 2, 1, 1650,
                        PropertyStatus.RENTED, "AK-412-7731", 6.6930, -1.5500,
                        "Quiet apartment with a balcony, borehole water and parking for one car.",
                        "living-2", "bedroom-3", "living-3", "dining-1"),
                home(AMA, "Kotei Serene 3-Bedroom House", "Kotei", "House", 3, 2, 2500,
                        PropertyStatus.RENTED, "AK-208-1146", 6.6650, -1.5470,
                        "Detached house with a walled compound, garden and three self-contained bedrooms.",
                        "living-3", "bedroom-4", "dining-1", "living-1"),
                home(AMA, "Bomso Cozy Self-Contained", "Bomso", "Self-contained", 1, 1, 1200,
                        PropertyStatus.RENTED, "AK-115-6620", 6.6820, -1.5770,
                        "Bright single room with its own bathroom and kitchenette. No pets.",
                        "bedroom-3", "living-2", "bedroom-2", "dining-1"),
                // The front end has no description, address or map pin for these two, so they are made up
                home(KWAME, "Boadi Garden Hostel", "Boadi", "Hostel", 1, 1, 700,
                        PropertyStatus.RENTED, "AK-300-1001", 6.6790, -1.5400,
                        "Hostel room with a shared garden and study area.",
                        "bedroom-4", "living-1", "bedroom-2", "dining-1"),
                home(EFUA, "Ayeduase Palm Flat", "Ayeduase", "Apartment", 1, 1, 1200,
                        PropertyStatus.RENTED, "AK-300-1002", 6.6725, -1.5610,
                        "One-bedroom flat close to campus.",
                        "dining-1", "living-3", "bedroom-3", "living-2")));
    }

    private Property home(
            UUID ownerId, String title, String area, String type, int bedrooms, int bathrooms, int price,
            PropertyStatus status, String ghanaPostGps, double latitude, double longitude,
            String description, String... photos) {

        Property property = new Property();
        property.setOwnerId(ownerId);
        property.setTitle(title);
        property.setArea(area);
        property.setPropertyType(type);
        property.setBedrooms(bedrooms);
        property.setBathrooms(bathrooms);
        property.setPrice(BigDecimal.valueOf(price));
        property.setPricePer(PricePer.MONTH);
        property.setStatus(status);
        property.setGhanaPostGps(ghanaPostGps);
        property.setLatitude(latitude);
        property.setLongitude(longitude);
        property.setDescription(description);

        // These photos are in the front end's images/homes folder
        for (String photo : photos) {
            property.getImages().add("images/homes/" + photo + ".jpg");
        }
        return property;
    }
}
