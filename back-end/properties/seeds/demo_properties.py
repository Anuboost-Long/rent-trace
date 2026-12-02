from dataclasses import dataclass

PHOTO_URL = "https://images.unsplash.com/photo-{id}?w=1200&q=80&fm=jpg&fit=max"

LIVING = [
    "1502672260266-1c1ef2d93688",
    "1560448204-e02f11c3d0e2",
    "1493809842364-78817add7ffb",
    "1600607687939-ce8a6c25118c",
    "1554995207-c18c203602cb",
    "1505691938895-1758d7feb511",
    "1618221195710-dd6b41faaea6",
    "1583847268964-b28dc8f51f92",
    "1598928506311-c55ded91a20c",
    "1536376072261-38c75010e6c9",
    "1560185007-cde436f6a4d0",
    "1560185127-6ed189bf02f4",
    "1565182999561-18d7dc61c393",
]
KITCHEN = [
    "1522708323590-d24dbb6b0267",
    "1484154218962-a197022b5858",
    "1507089947368-19c1da9775ae",
]
BEDROOM = [
    "1540518614846-7eded433c457",
    "1560185893-a55cbc8c57e8",
    "1522771739844-6a9f6d5f14af",
    "1556020685-ae41abfc9365",
]
BATHROOM = ["1584622650111-993a426fbf0a", "1552321554-5fefe8c9ef14"]


@dataclass(frozen=True)
class DemoUnit:
    name: str
    unit_type: str
    rent: int
    description: str
    unit_number: str | None = None
    max_occupants: int = 2


@dataclass(frozen=True)
class DemoProperty:
    name: str
    property_type: str
    address: str
    suburb: str
    state: str
    postcode: str
    description: str
    exteriors: list[str]
    units: list[DemoUnit]
    listing: str = "AVAILABLE"
    rooms: tuple[str, ...] = ("living", "kitchen", "bedroom", "bathroom")


def whole(rent, description, max_occupants=4):
    return [
        DemoUnit("Whole house", "WHOLE_PROPERTY", rent, description, max_occupants=max_occupants)
    ]


DEMO_PROPERTIES = [
    DemoProperty(
        "Coogee Beachside Residence",
        "HOUSE",
        "18 Dolphin Street",
        "Coogee",
        "NSW",
        "2034",
        "A bright four-bedroom home a short walk from Coogee Beach, with a heated pool, a "
        "north-facing deck and a double garage. Cafés and the bus to the city are at the end "
        "of the street.",
        ["1564013799919-ab600027ffc6", "1613490493576-7fde63acd811"],
        whole(1650, "Four bedrooms, three bathrooms, pool and deck.", 6),
    ),
    DemoProperty(
        "Paddington Terrace Houses",
        "TOWNHOUSE",
        "42 Glenmore Road",
        "Paddington",
        "NSW",
        "2021",
        "Two renovated terraces on a quiet tree-lined street. Original timber floors, a modern "
        "kitchen and a private courtyard in each, close to Oxford Street and the park.",
        ["1494526585095-c41746248156"],
        [
            DemoUnit(
                "Terrace 1",
                "APARTMENT",
                1180,
                "Three bedrooms over two levels with a courtyard.",
                "1",
                4,
            ),
            DemoUnit(
                "Terrace 2",
                "APARTMENT",
                1120,
                "Two bedrooms and a study, with a sunny courtyard.",
                "2",
                3,
            ),
        ],
    ),
    DemoProperty(
        "Pyrmont Harbourside Apartments",
        "APARTMENT",
        "9 Murray Street",
        "Pyrmont",
        "NSW",
        "2009",
        "A modern block beside the harbour with a gym and rooftop terrace. Each apartment has "
        "air conditioning, a balcony and secure parking, a ten-minute walk to Darling Harbour.",
        ["1460317442991-0ec209397118", "1515263487990-61b07816b324"],
        [
            DemoUnit(
                "Apartment 4A",
                "APARTMENT",
                790,
                "One bedroom with a harbour-facing balcony.",
                "4A",
                2,
            ),
            DemoUnit(
                "Apartment 6B",
                "APARTMENT",
                1060,
                "Two bedrooms, two bathrooms and a car space.",
                "6B",
                3,
            ),
            DemoUnit(
                "Apartment 8C", "APARTMENT", 1240, "Corner two-bedroom with city views.", "8C", 3
            ),
        ],
        rooms=("living", "kitchen", "bedroom"),
    ),
    DemoProperty(
        "Newtown Studio Lofts",
        "STUDIO",
        "212 King Street",
        "Newtown",
        "NSW",
        "2042",
        "Compact, well-designed studios above King Street, with high ceilings, built-in storage "
        "and a shared roof garden. Trains, cafés and live music are all on the doorstep.",
        ["1567496898669-ee935f5f647a"],
        [
            DemoUnit("Studio 1", "STUDIO", 540, "Open-plan studio with a kitchenette.", "1", 1),
            DemoUnit("Studio 2", "STUDIO", 560, "Corner studio with extra windows.", "2", 2),
            DemoUnit("Studio 3", "STUDIO", 520, "Quiet rear studio.", "3", 1),
        ],
        rooms=("living", "bathroom"),
    ),
    DemoProperty(
        "Fitzroy Garden Cottage",
        "HOUSE",
        "37 Brunswick Street",
        "Fitzroy",
        "VIC",
        "3065",
        "A restored weatherboard cottage with a leafy back garden and a vegetable patch. Two "
        "bedrooms, an updated kitchen and trams to the city a minute away.",
        ["1583608205776-bfd35f0d9f83", "1480074568708-e7b720bb3f09"],
        whole(860, "Two bedrooms, one bathroom and a garden.", 3),
    ),
    DemoProperty(
        "St Kilda Sea Breeze Apartments",
        "APARTMENT",
        "14 Acland Street",
        "St Kilda",
        "VIC",
        "3182",
        "Art deco charm with modern fittings, two streets from the beach and the Esplanade. "
        "Built-in robes, a lift and a secure bike room.",
        ["1574362848149-11496d93a7c7", "1460317442991-0ec209397118"],
        [
            DemoUnit("Apartment 1", "APARTMENT", 620, "One bedroom with a sunny lounge.", "1", 2),
            DemoUnit("Apartment 2", "APARTMENT", 690, "One bedroom plus a study nook.", "2", 2),
            DemoUnit("Apartment 5", "APARTMENT", 880, "Two bedrooms with a balcony.", "5", 3),
            DemoUnit(
                "Apartment 6", "APARTMENT", 910, "Top floor, two bedrooms, sea glimpses.", "6", 3
            ),
        ],
        rooms=("living", "kitchen", "bedroom"),
    ),
    DemoProperty(
        "Brunswick Share House",
        "HOUSE",
        "88 Sydney Road",
        "Brunswick",
        "VIC",
        "3056",
        "A friendly four-room share house with a big kitchen, a lounge and a garden, close to "
        "the tram and the shops. Bills are shared and the rooms are furnished on request.",
        ["1558036117-15d82a90b9b1"],
        [
            DemoUnit("Room A", "ROOM", 290, "Large front room with a built-in robe.", "A", 1),
            DemoUnit("Room B", "ROOM", 270, "Bright room facing the garden.", "B", 1),
            DemoUnit("Room C", "ROOM", 250, "Quiet room at the back of the house.", "C", 1),
            DemoUnit("Room D", "ROOM", 310, "Master room with an ensuite.", "D", 2),
        ],
    ),
    DemoProperty(
        "Richmond Warehouse Residences",
        "APARTMENT",
        "55 Bridge Road",
        "Richmond",
        "VIC",
        "3121",
        "Two converted warehouse apartments with exposed brick, three-metre ceilings and big "
        "windows. A short walk to the MCG and the Yarra.",
        ["1515263487990-61b07816b324"],
        [
            DemoUnit(
                "Loft 1", "APARTMENT", 950, "Two-storey loft with a mezzanine bedroom.", "1", 2
            ),
            DemoUnit("Loft 2", "APARTMENT", 870, "One-bedroom loft with a study.", "2", 2),
        ],
        listing="DRAFT",
        rooms=("living", "kitchen", "bedroom"),
    ),
    DemoProperty(
        "New Farm Queenslander",
        "HOUSE",
        "21 Brunswick Street",
        "New Farm",
        "QLD",
        "4005",
        "A classic raised Queenslander with deep verandahs, polished floors and a lush garden "
        "near the river and Merthyr Village. Ceiling fans and air conditioning throughout.",
        ["1564013799919-ab600027ffc6", "1570129477492-45c003edd2be"],
        whole(980, "Four bedrooms, verandahs on two sides and a garden.", 5),
    ),
    DemoProperty(
        "West End Riverside Units",
        "APARTMENT",
        "63 Boundary Street",
        "West End",
        "QLD",
        "4101",
        "Relaxed apartments in the heart of West End, near the markets and the river path. Each "
        "has a balcony, ceiling fans and secure parking.",
        ["1545324418-cc1a3fa10c00", "1574362848149-11496d93a7c7"],
        [
            DemoUnit("Unit 2", "APARTMENT", 560, "One bedroom with a leafy balcony.", "2", 2),
            DemoUnit("Unit 4", "APARTMENT", 710, "Two bedrooms and a car space.", "4", 3),
            DemoUnit(
                "Unit 7", "APARTMENT", 780, "Top-floor two bedrooms with river glimpses.", "7", 3
            ),
        ],
        rooms=("living", "kitchen", "bedroom"),
    ),
    DemoProperty(
        "Burleigh Beach House",
        "HOUSE",
        "7 The Esplanade",
        "Burleigh Heads",
        "QLD",
        "4220",
        "A relaxed beach house with a covered deck, an outdoor shower and a pool, steps from "
        "the sand and the Burleigh Heads cafés.",
        ["1600596542815-ffad4c1539a9", "1599809275671-b5942cabc7a2"],
        whole(1380, "Four bedrooms, pool and a covered deck.", 6),
    ),
    DemoProperty(
        "Cottesloe Ocean View House",
        "HOUSE",
        "16 Marine Parade",
        "Cottesloe",
        "WA",
        "6011",
        "A modern family home with ocean views from the upper level, an open-plan kitchen and "
        "a north-facing garden. Cottesloe Beach is a five-minute walk.",
        ["1580587771525-78b9dba3b914", "1512917774080-9991f1c4c750"],
        whole(1720, "Five bedrooms, three bathrooms and ocean views.", 7),
    ),
    DemoProperty(
        "Fremantle Artisan Townhouses",
        "TOWNHOUSE",
        "28 South Terrace",
        "Fremantle",
        "WA",
        "6160",
        "Two townhouses in a restored street near the markets and the port. Courtyards, timber "
        "floors and a reverse-cycle air conditioner in each.",
        ["1494526585095-c41746248156"],
        [
            DemoUnit(
                "Townhouse 1",
                "APARTMENT",
                780,
                "Two bedrooms over two levels with a courtyard.",
                "1",
                3,
            ),
            DemoUnit(
                "Townhouse 2", "APARTMENT", 820, "Three bedrooms with a rooftop terrace.", "2", 4
            ),
        ],
        listing="DRAFT",
    ),
    DemoProperty(
        "Glenelg Seaside Apartments",
        "APARTMENT",
        "5 Jetty Road",
        "Glenelg",
        "SA",
        "5045",
        "Light-filled apartments close to the beach and the tram into Adelaide. Each has a "
        "balcony, a car space and access to a shared pool.",
        ["1460317442991-0ec209397118", "1567496898669-ee935f5f647a"],
        [
            DemoUnit("Apartment 3", "APARTMENT", 520, "One bedroom with a balcony.", "3", 2),
            DemoUnit("Apartment 9", "APARTMENT", 640, "Two bedrooms and a car space.", "9", 3),
            DemoUnit("Apartment 12", "APARTMENT", 700, "Two bedrooms, corner position.", "12", 3),
        ],
        listing="UNLISTED",
        rooms=("living", "kitchen", "bedroom"),
    ),
    DemoProperty(
        "Kingston Foreshore Residences",
        "APARTMENT",
        "12 Giles Street",
        "Kingston",
        "ACT",
        "2604",
        "Contemporary apartments by the lake, with underfloor heating, a gym and walking tracks "
        "on the doorstep. Parliament House and the Kingston shops are minutes away.",
        ["1515263487990-61b07816b324", "1545324418-cc1a3fa10c00"],
        [
            DemoUnit(
                "Apartment 102",
                "APARTMENT",
                640,
                "One bedroom with a lake-facing balcony.",
                "102",
                2,
            ),
            DemoUnit("Apartment 305", "APARTMENT", 820, "Two bedrooms, two bathrooms.", "305", 3),
        ],
        rooms=("living", "kitchen", "bedroom"),
    ),
    DemoProperty(
        "Battery Point Heritage Cottage",
        "HOUSE",
        "22 Hampden Road",
        "Battery Point",
        "TAS",
        "7004",
        "A charming sandstone-era cottage on a quiet lane near Salamanca. Open fireplace, "
        "a cottage garden and views of the Derwent from the back deck.",
        ["1449844908441-8829872d2607", "1576941089067-2de3c901e126"],
        whole(740, "Two bedrooms, a fireplace and a cottage garden.", 3),
    ),
]
