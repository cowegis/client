import controlTypes from './control';
import EditorElement from './element/EditorElement';
import MapElement from './element/MapElement';
import {mapFactory} from './factory';
import iconTypes from './icon';
import SvgIcon from './icon/SvgIcon';
import layerTypes from './layer';

import '../css/cowegis.css';

customElements.define('cowegis-map', MapElement);
customElements.define('cowegis-editor', EditorElement);

export { layerTypes, iconTypes, controlTypes, mapFactory, SvgIcon };
