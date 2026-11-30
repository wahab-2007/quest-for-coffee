# Campus artwork and interaction

Quest for Coffee uses a compressed, connected pixel-art Gilmorehill campus with one region per week. Its ordering follows the course progression. The layout is fictional.

| Region | Exterior cues | Interior |
| --- | --- | --- |
| James McCune Smith Learning Hub | Four curved terracotta fin bands, pale end towers and a glazed ground floor | Glazed atrium, tiered timber seating and a study gallery |
| Boyd Orr Building | Tall concrete slab, repeated horizontal window bands | Computing desks and green-lit monitors |
| University Library | Ribbed concrete and stacked ribbon glazing | Bookshelves, study desks, Java reference service |
| The Quadrangles | Sandstone wings around a landscaped court | Quiet tables |
| Fraser Building | Layered façade, glazed café frontage | Café seating |
| Queen Margaret Union | Low, broad brick frontage, signage and awning | Barista and cosmetic shop |
| Glasgow University Union | Sandstone block, tall arches, split wings | Union study tables |
| The Cloisters | Repeating pointed arches and stone columns | Stone-floored study room |
| Gilbert Scott Building | Tall central spire and turrets, pale masonry, clock and Gothic glazing | Final-course hall |

University Avenue connects the teaching areas. Cappuccino-coloured paths mark the lesson sequence and continue across the district edges. Solid buildings and props use a shared collision map. Keyboard and touch direction move the character directly. Tapping the ground uses a path around obstacles. Tapping a nearby object or lesson waypoint walks to it before interaction. Approaching an entrance, service desk or NPC reveals its interaction key.

## Reference attempts

The JMS façade uses the street-level photograph supplied by the project owner. The execution proxy blocked the official University of Glasgow URLs below and Wikimedia Commons. The interiors are original interpretations using the project descriptions and each building’s function. Building footprints, precise routes, signs, rooms, planting and clutter are stylised assumptions. Recognisability has been reviewed in Chromium against those descriptions.

- [University campus maps](https://www.gla.ac.uk/explore/maps/)
- [Official campus directions](https://www.gla.ac.uk/explore/visit/undergraduate/opendays/gettingaroundcampus/)
- [University Gardens tour](https://www.gla.ac.uk/explore/visit/campustours/prospectivestudents/studentsselfguided/universitygardens/)
- [James McCune Smith Learning Hub](https://www.gla.ac.uk/myglasgow/jamesmccunesmith/)

## Asset pipeline

The browser draws all imagery locally from original code. Ground uses deterministic 16-pixel tiles, campus geometry and props use hand-built pixel shapes, and the blue rubber duck uses hand-authored pixel grids with directional frames. Walking foot positions, idle blinks and celebration particles are animated on the canvas. No cloud asset, linked photograph, borrowed sprite or third-party tileset is required. The renderer keeps integer drawing coordinates and uses nearest-neighbour canvas scaling.

The renderer caches immutable landscape, façade and tree artwork. It animates pedestrians, pigeons, rain, puddle ripples, leaves and lighting at runtime. Ambient weather is optional. Reduced motion suppresses particle movement and camera easing. Each region has a persistent lesson path, boss waypoint and chest. Six NPC roles appear outside and in the matching interiors.
