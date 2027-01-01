// Everything about a home that only Property Details needs.
// Load it after homes.js.
//
// The owners, phone numbers and GPS codes are made up. When there is a back end,
// it must only send the phone, GPS code and exact place to people who may see
// them. Hiding them on the page is not enough, because anyone can read this file.

// ownerPageId is the same home's id in sample-data.js, which My Properties and
// List a property use. The back end will give each home one id, so this can go then.

// The features an owner can choose from, in the groups the page shows
const featureGroups = {
  Interior: ["POP ceilings", "Tiled floors", "Wooden floors", "Built-in wardrobes", "Ceiling fans", "Balcony"],
  Kitchen: ["Fitted cabinets", "Space for a gas cooker", "Kitchen store room"],
  Compound: ["Walled and gated", "Paved yard", "Garden", "Security man"],
  Utilities: ["Prepaid meter", "Borehole water", "Polytank", "Air conditioning"]
};
const parkingChoices = ["Walled and gated parking", "Open compound parking", "Street parking"];
const petChoices = ["Small pets allowed", "No pets"];

const homeDetails = {
  1: {
    owner: "Kwabena Boateng", phone: "+233200000001", gps: "AK-000-0001",
    lat: 6.6689, lng: -1.5634, landmark: "Near Ayeduase New Site junction",
    parking: "Walled and gated parking", pets: "Small pets allowed",
    description: "Bright, newly finished 2-bedroom apartment in quiet Ayeduase New Site, a short trotro ride from the KNUST Commercial Area. It has tiled floors throughout, a separate prepaid meter and a borehole, so the water keeps running when the taps don't.",
    features: [
      "POP ceilings", "Tiled floors", "Built-in wardrobes", "Fitted cabinets",
      "Space for a gas cooker", "Walled and gated", "Paved yard", "Prepaid meter",
      "Borehole water"
    ],
    photos: [
      { src: "images/living-room.jpg", label: "Living room" },
      { src: "images/rooms/kitchen-1.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-1.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-1.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-1.jpg", label: "Compound" }
    ]
  },
  2: {
    owner: "Efua Mensah", phone: "+233200000002", gps: "AK-000-0002",
    lat: 6.6581, lng: -1.5541, landmark: "Behind the Kotei market",
    parking: "Walled and gated parking", pets: "Small pets allowed",
    description: "A calm family house on its own plot, with a small front garden and room for two cars. All three bedrooms have windows on two sides, so they stay cool in the afternoon.",
    features: [
      "Tiled floors", "Built-in wardrobes", "Ceiling fans", "Fitted cabinets",
      "Kitchen store room", "Walled and gated", "Garden", "Prepaid meter",
      "Polytank", "Air conditioning"
    ],
    photos: [
      { src: "images/modern-house.jpg", label: "Front of the house" },
      { src: "images/rooms/kitchen-2.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-2.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-2.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-1.jpg", label: "Compound" }
    ]
  },
  3: {
    owner: "Yaw Owusu", phone: "+233200000003", gps: "AK-000-0003",
    lat: 6.6858, lng: -1.5788, landmark: "Five minutes from Bomso junction",
    parking: "Street parking", pets: "No pets",
    description: "A cosy self-contained home with its own kitchen corner and bathroom, so nothing is shared. It suits one person or a couple who want to walk to campus or town.",
    features: [
      "Tiled floors", "Ceiling fans", "Fitted cabinets", "Space for a gas cooker",
      "Security man", "Prepaid meter", "Polytank"
    ],
    photos: [
      { src: "images/self-contained.jpg", label: "Living area" },
      { src: "images/rooms/kitchen-3.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-3.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-3.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-2.jpg", label: "Compound" }
    ]
  },
  4: {
    owner: "Ama Serwaa", phone: "+233241234567", ownerPageId: 102, gps: "AK-000-0004",
    lat: 6.6936, lng: -1.5519, landmark: "Off the Kentinkrono main road",
    parking: "Open compound parking", pets: "Small pets allowed",
    description: "A roomy apartment on the first floor with big windows and a dining corner. The compound is shared with two other quiet households.",
    features: [
      "Tiled floors", "Ceiling fans", "Balcony", "Fitted cabinets",
      "Walled and gated", "Prepaid meter", "Polytank"
    ],
    photos: [
      { src: "images/bright-apartment.jpg", label: "Living room" },
      { src: "images/rooms/kitchen-1.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-2.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-1.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-2.jpg", label: "Compound" }
    ]
  },
  5: {
    owner: "Kojo Asante", phone: "+233200000005", gps: "AK-000-0005",
    lat: 6.6748, lng: -1.5438, landmark: "Close to Boadi junction",
    parking: "Walled and gated parking", pets: "Small pets allowed",
    description: "An open, modern house around an old shade tree. The living room opens onto the grass, and there is a separate guest room near the entrance.",
    features: [
      "POP ceilings", "Wooden floors", "Built-in wardrobes", "Fitted cabinets",
      "Kitchen store room", "Walled and gated", "Garden", "Security man",
      "Prepaid meter", "Borehole water", "Air conditioning"
    ],
    photos: [
      { src: "images/garden-house.jpg", label: "Garden side" },
      { src: "images/rooms/kitchen-2.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-2.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-2.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-2.jpg", label: "Compound" }
    ]
  },
  6: {
    owner: "Abena Osei", phone: "+233200000006", gps: "AK-000-0006",
    lat: 6.6671, lng: -1.5602, landmark: "Behind the Ayeduase school park",
    parking: "Street parking", pets: "No pets",
    description: "A sunny one-room studio with its own bathroom and a wall of shelves. It's small, but everything you need is within reach.",
    features: [
      "Tiled floors", "Ceiling fans", "Fitted cabinets", "Walled and gated",
      "Prepaid meter", "Polytank"
    ],
    photos: [
      { src: "images/studio.jpg", label: "Living area" },
      { src: "images/rooms/kitchen-3.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-1.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-3.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-1.jpg", label: "Compound" }
    ]
  },
  7: {
    owner: "Nana Akua Agyeman", phone: "+233200000007", gps: "AK-000-0007",
    lat: 6.6921, lng: -1.5548, landmark: "Near the Kentinkrono palm grove",
    parking: "Walled and gated parking", pets: "Small pets allowed",
    description: "A large family house with a long veranda, tall palms and plenty of grass for children to play. Four bedrooms, one of them downstairs for older visitors.",
    features: [
      "Wooden floors", "Built-in wardrobes", "Balcony", "Fitted cabinets",
      "Kitchen store room", "Walled and gated", "Garden", "Security man",
      "Prepaid meter", "Borehole water", "Air conditioning"
    ],
    photos: [
      { src: "images/palm-house.jpg", label: "Front of the house" },
      { src: "images/rooms/kitchen-2.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-2.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-2.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-1.jpg", label: "Compound" }
    ]
  },
  8: {
    owner: "Adwoa Frimpong", phone: "+233200000008", gps: "AK-000-0008",
    lat: 6.6731, lng: -1.5466, landmark: "On the Boadi hill road",
    parking: "Open compound parking", pets: "No pets",
    description: "A neat apartment on higher ground, with a breeze most evenings. Both bedrooms have their own bathroom.",
    features: [
      "POP ceilings", "Tiled floors", "Built-in wardrobes", "Fitted cabinets",
      "Walled and gated", "Prepaid meter", "Borehole water"
    ],
    photos: [
      { src: "images/blue-apartment.jpg", label: "Living room" },
      { src: "images/rooms/kitchen-1.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-3.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-1.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-1.jpg", label: "Compound" }
    ]
  },
  9: {
    owner: "Kwame Appiah", phone: "+233200000009", gps: "AK-000-0009",
    lat: 6.6842, lng: -1.5812, landmark: "Opposite the Bomso gate",
    parking: "Open compound parking", pets: "Small pets allowed",
    description: "A stylish one-bedroom apartment with tall windows and lots of light. It's an easy walk from the campus gate, with shops just outside.",
    features: [
      "Tiled floors", "Ceiling fans", "Balcony", "Fitted cabinets",
      "Space for a gas cooker", "Security man", "Prepaid meter", "Polytank"
    ],
    photos: [
      { src: "images/plant-studio.jpg", label: "Living room" },
      { src: "images/rooms/kitchen-3.jpg", label: "Kitchen" },
      { src: "images/rooms/bedroom-1.jpg", label: "Bedroom" },
      { src: "images/rooms/bathroom-2.jpg", label: "Bathroom" },
      { src: "images/rooms/compound-2.jpg", label: "Compound" }
    ]
  }
};

// One home with all its details, or undefined if there is no home with that id
function getHome(id) {
  const home = homes.find(home => home.id === Number(id));
  return home && { ...home, ...homeDetails[home.id] };
}

// +233200000001 becomes +233 20 000 0001
function readablePhone(phone) {
  return phone.replace(/^(\+233)(\d{2})(\d{3})(\d{4})$/, "$1 $2 $3 $4");
}

// Text that a person typed must not be able to add HTML to the page
function safeText(text) {
  const box = document.createElement("span");
  box.textContent = text;
  return box.innerHTML.replaceAll('"', "&quot;");
}
