// A drawn map of the areas around KNUST. Browse and
// Property Details use it. It is a sketch, so distances are only roughly right.
// Later it can be swapped for a real map, because places are kept as latitude and longitude.

// The part of the world the drawing shows, and its size
const mapEdges = { top: 6.700, bottom: 6.6516, left: -1.600, right: -1.530 };
const mapSize = { width: 800, height: 560 };

// Roughly the middle of each area
const areaPlaces = {
  Ayeduase:    { lat: 6.6680, lng: -1.5620 },
  Kotei:       { lat: 6.6575, lng: -1.5530 },
  Bomso:       { lat: 6.6850, lng: -1.5800 },
  Boadi:       { lat: 6.6740, lng: -1.5450 },
  Kentinkrono: { lat: 6.6930, lng: -1.5530 }
};

const wholeMap = { x: 0, y: 0, width: mapSize.width, height: mapSize.height };


// Turns a latitude and longitude into a point on the drawing
function placeToPoint({ lat, lng }) {
  return {
    x: (lng - mapEdges.left) / (mapEdges.right - mapEdges.left) * mapSize.width,
    y: (mapEdges.top - lat) / (mapEdges.top - mapEdges.bottom) * mapSize.height
  };
}

// And back again
function pointToPlace({ x, y }) {
  return {
    lat: Number((mapEdges.top - y / mapSize.height * (mapEdges.top - mapEdges.bottom)).toFixed(5)),
    lng: Number((mapEdges.left + x / mapSize.width * (mapEdges.right - mapEdges.left)).toFixed(5))
  };
}

// The part of the map around one place. Never goes past the edge of the drawing.
function mapAround(place, width, height) {
  const point = placeToPoint(place);
  return {
    x: Math.min(Math.max(point.x - width / 2, 0), mapSize.width - width),
    y: Math.min(Math.max(point.y - height / 2, 0), mapSize.height - height),
    width,
    height
  };
}

// The CSS position of a place, for a pin or button that lies on top of the map
function mapPosition(place, view = wholeMap) {
  const point = placeToPoint(place);
  const left = (point.x - view.x) / view.width * 100;
  const top = (point.y - view.y) / view.height * 100;
  return `left: ${left}%; top: ${top}%`;
}

// The names of the areas, to put on top of the drawing
function areaLabels(view = wholeMap) {
  return Object.entries(areaPlaces)
    .map(([name, place]) => `<span class="map-label" style="${mapPosition(place, view)}">${name}</span>`)
    .join("");
}

function mapDrawing(view = wholeMap) {
  return `
    <svg class="map-drawing" viewBox="${view.x} ${view.y} ${view.width} ${view.height}" aria-hidden="true">
      <path d="M0 0H800V560H0z" fill="#EFEBE1"/>
      <path d="M205 235Q300 195 395 230Q455 285 390 350Q300 400 215 345Q170 290 205 235z" fill="#D8DFC6"/>
      <path d="M560 380Q650 350 800 400V560H600Q540 470 560 380z" fill="#E1E5D2"/>
      <path d="M0 440Q90 410 150 470Q180 530 150 560H0z" fill="#E1E5D2"/>
      <path d="M690 0Q660 120 720 210Q770 300 700 400Q650 480 690 560" fill="none" stroke="#C3D7DC" stroke-width="13"/>
      <g fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round">
        <path d="M229 100V173Q190 280 180 380T230 560"/>
        <path d="M229 215Q330 190 420 215T537 140"/>
        <path d="M405 225Q440 300 434 370T503 474T560 560"/>
        <path d="M180 390Q300 420 434 385T629 315T800 270"/>
        <path d="M537 100Q590 200 629 301T610 450T503 490"/>
        <path d="M0 300Q90 290 185 330"/>
      </g>
      <g fill="none" stroke="#FFFFFF" stroke-width="4">
        <path d="M434 340H540M434 400H350V480H480M590 250H680M600 350H700M160 140H300M150 200H229M480 60V120M600 50V130M460 440H400M550 430H640"/>
      </g>
      <path d="M0 150Q200 90 400 110T800 40" fill="none" stroke="#FFFFFF" stroke-width="18"/>
      <path d="M0 150Q200 90 400 110T800 40" fill="none" stroke="#E8BE83" stroke-width="12"/>
      <text x="302" y="295">KNUST campus</text>
    </svg>`;
}
