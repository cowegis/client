import leaflet from 'leaflet';

import '@raruto/leaflet-gesture-handling';
import { ATTRIBUTION} from '../config';

import defaultIcons from './defaultIcons';

/* This code is needed to properly load the images in the Leaflet CSS */
delete leaflet.Icon.Default.prototype._getIconUrl;

leaflet.Icon.Default.mergeOptions(defaultIcons);

leaflet.Control.Attribution.addInitHook(function() {
    this.options.prefix = ATTRIBUTION + this.options.prefix;
});

leaflet.Control.Attribution.include({
    setPrefix: function (prefix) {
        if (prefix.indexOf(ATTRIBUTION) === -1) {
            prefix = ATTRIBUTION + prefix;
        }

        this.options.prefix = prefix;

        this._update();
        return this;
    }
});

export default leaflet;
