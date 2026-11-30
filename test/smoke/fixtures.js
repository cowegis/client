import { featureCollection, point } from '../helpers';

export const controls = {
    attribution: { options: {}, attributions: [] },
    fullscreen: { options: {} },
    geocoder: { options: {} },
    layers: { options: {}, baseLayers: [], overlays: [] },
    loading: { options: {} },
    scale: { options: {} },
    zoom: { options: {} },
};

export const layers = {
    data: {
        options: {},
        data: { type: 'inline', format: 'geojson', data: featureCollection(point(13.4, 52.5)) },
    },
    featureGroup: { options: {}, layers: [] },
    layerGroupFactory: { options: {}, layers: [] },
    markerClusterGroup: { options: {}, layers: [] },
    overpass: { options: { query: 'node(BBOX);out;' } },
    provider: { options: {}, provider: 'OpenStreetMap', variant: null },
    tileLayer: { options: {}, urlTemplate: 'https://tiles.example/{z}/{x}/{y}.png' },
};

export const icons = {
    div: { options: {} },
    fontAwesome: { options: {} },
    image: { options: { iconUrl: 'marker.png' } },
    svg: { options: {} },
};
