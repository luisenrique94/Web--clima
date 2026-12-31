(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * Definición de iconos SVG vectoriales locales (sin fuentes externas ni innerHTML).
   */
  var ICON_SHAPES = {
    thermostat: [
      { tag: 'path', attrs: { d: 'M12 3a2.5 2.5 0 0 0-2.5 2.5v8.2a4.5 4.5 0 1 0 5 0V5.5A2.5 2.5 0 0 0 12 3Z' } },
      { tag: 'line', attrs: { x1: '12', y1: '10', x2: '12', y2: '17' } },
      { tag: 'circle', attrs: { cx: '12', cy: '17.5', r: '1.3', fill: 'currentColor', stroke: 'none' } },
      { tag: 'line', attrs: { x1: '17', y1: '7', x2: '20', y2: '7' } },
      { tag: 'line', attrs: { x1: '17', y1: '10.5', x2: '19.5', y2: '10.5' } }
    ],
    device_thermostat: [
      { tag: 'path', attrs: { d: 'M12 3a2.5 2.5 0 0 0-2.5 2.5v8.2a4.5 4.5 0 1 0 5 0V5.5A2.5 2.5 0 0 0 12 3Z' } },
      { tag: 'line', attrs: { x1: '12', y1: '11', x2: '12', y2: '17' } },
      { tag: 'circle', attrs: { cx: '12', cy: '17.5', r: '1.3', fill: 'currentColor', stroke: 'none' } }
    ],
    search: [
      { tag: 'circle', attrs: { cx: '11', cy: '11', r: '7' } },
      { tag: 'line', attrs: { x1: '20', y1: '20', x2: '16.2', y2: '16.2' } }
    ],
    water_drop: [
      { tag: 'path', attrs: { d: 'M12 3.2S6 10.1 6 14.3a6 6 0 0 0 12 0C18 10.1 12 3.2 12 3.2Z' } }
    ],
    air: [
      { tag: 'path', attrs: { d: 'M3 9h10.5a2.5 2.5 0 1 0-2.5-2.5' } },
      { tag: 'path', attrs: { d: 'M3 13h14.5a2.5 2.5 0 1 1-2.5 2.5' } },
      { tag: 'path', attrs: { d: 'M3 17h7.5a2 2 0 1 1-2 2' } }
    ],
    sunny: [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '4' } },
      { tag: 'line', attrs: { x1: '12', y1: '2.5', x2: '12', y2: '5' } },
      { tag: 'line', attrs: { x1: '12', y1: '19', x2: '12', y2: '21.5' } },
      { tag: 'line', attrs: { x1: '2.5', y1: '12', x2: '5', y2: '12' } },
      { tag: 'line', attrs: { x1: '19', y1: '12', x2: '21.5', y2: '12' } },
      { tag: 'line', attrs: { x1: '5.3', y1: '5.3', x2: '7', y2: '7' } },
      { tag: 'line', attrs: { x1: '17', y1: '17', x2: '18.7', y2: '18.7' } },
      { tag: 'line', attrs: { x1: '18.7', y1: '5.3', x2: '17', y2: '7' } },
      { tag: 'line', attrs: { x1: '7', y1: '17', x2: '5.3', y2: '18.7' } }
    ],
    partly_cloudy_day: [
      { tag: 'path', attrs: { d: 'M12 4.5v1.6M17.2 6.7l-1.1 1.1M19.5 11.8h-1.6M6.8 6.7l1.1 1.1' } },
      { tag: 'path', attrs: { d: 'M9 12a3.6 3.6 0 0 1 6.7-1.6' } },
      { tag: 'path', attrs: { d: 'M7 19h10.2a3.3 3.3 0 0 0 .4-6.6 4.6 4.6 0 0 0-8.8-1A3.4 3.4 0 0 0 7 19Z' } }
    ],
    cloud: [
      { tag: 'path', attrs: { d: 'M6.8 18.5h10.5a3.7 3.7 0 0 0 .5-7.4 5.2 5.2 0 0 0-10-1.1A3.9 3.9 0 0 0 6.8 18.5Z' } }
    ],
    foggy: [
      { tag: 'path', attrs: { d: 'M6.5 14h11a3.2 3.2 0 0 0 .4-6.4 4.6 4.6 0 0 0-8.8-1A3.4 3.4 0 0 0 6.5 14Z' } },
      { tag: 'line', attrs: { x1: '4.5', y1: '17.2', x2: '19.5', y2: '17.2' } },
      { tag: 'line', attrs: { x1: '6.5', y1: '20.5', x2: '17.5', y2: '20.5' } }
    ],
    rainy: [
      { tag: 'path', attrs: { d: 'M6.5 14.5h11a3.2 3.2 0 0 0 .4-6.4 4.6 4.6 0 0 0-8.8-1A3.4 3.4 0 0 0 6.5 14.5Z' } },
      { tag: 'line', attrs: { x1: '8.5', y1: '17.2', x2: '7.3', y2: '20.5' } },
      { tag: 'line', attrs: { x1: '12.5', y1: '17.2', x2: '11.3', y2: '20.5' } },
      { tag: 'line', attrs: { x1: '16.5', y1: '17.2', x2: '15.3', y2: '20.5' } }
    ],
    ac_unit: [
      { tag: 'line', attrs: { x1: '12', y1: '3', x2: '12', y2: '21' } },
      { tag: 'line', attrs: { x1: '3', y1: '12', x2: '21', y2: '12' } },
      { tag: 'line', attrs: { x1: '5.6', y1: '5.6', x2: '18.4', y2: '18.4' } },
      { tag: 'line', attrs: { x1: '18.4', y1: '5.6', x2: '5.6', y2: '18.4' } }
    ],
    thunderstorm: [
      { tag: 'path', attrs: { d: 'M6.5 14h11a3.2 3.2 0 0 0 .4-6.4 4.6 4.6 0 0 0-8.8-1A3.4 3.4 0 0 0 6.5 14Z' } },
      { tag: 'path', attrs: { d: 'M13 14l-2.5 4h2.7L11 21.5' } }
    ],
    bookmark_add: [
      { tag: 'path', attrs: { d: 'M14 4H7a2 2 0 0 0-2 2v14l6-3.4L17 20v-7' } },
      { tag: 'line', attrs: { x1: '18', y1: '3.5', x2: '18', y2: '9.5' } },
      { tag: 'line', attrs: { x1: '15', y1: '6.5', x2: '21', y2: '6.5' } }
    ],
    bookmark_added: [
      { tag: 'path', attrs: { d: 'M14 4H7a2 2 0 0 0-2 2v14l6-3.4L17 20v-7.5' } },
      { tag: 'path', attrs: { d: 'M15 6.8l2 2 4-4' } }
    ],
    delete: [
      { tag: 'line', attrs: { x1: '4.5', y1: '6.5', x2: '19.5', y2: '6.5' } },
      { tag: 'path', attrs: { d: 'M9 6.5V4.8a1.3 1.3 0 0 1 1.3-1.3h3.4A1.3 1.3 0 0 1 15 4.8v1.7' } },
      { tag: 'path', attrs: { d: 'M6.5 6.5l.8 12.2A2 2 0 0 0 9.3 20.5h5.4a2 2 0 0 0 2-1.8l.8-12.2' } },
      { tag: 'line', attrs: { x1: '10', y1: '10.5', x2: '10', y2: '16.5' } },
      { tag: 'line', attrs: { x1: '14', y1: '10.5', x2: '14', y2: '16.5' } }
    ],
    arrow_forward: [
      { tag: 'line', attrs: { x1: '4.5', y1: '12', x2: '19.5', y2: '12' } },
      { tag: 'path', attrs: { d: 'M13.5 6l6 6-6 6' } }
    ],
    arrow_back: [
      { tag: 'line', attrs: { x1: '19.5', y1: '12', x2: '4.5', y2: '12' } },
      { tag: 'path', attrs: { d: 'M10.5 6l-6 6 6 6' } }
    ],
    close: [
      { tag: 'line', attrs: { x1: '6', y1: '6', x2: '18', y2: '18' } },
      { tag: 'line', attrs: { x1: '18', y1: '6', x2: '6', y2: '18' } }
    ],
    error: [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
      { tag: 'line', attrs: { x1: '12', y1: '7.5', x2: '12', y2: '13' } },
      { tag: 'circle', attrs: { cx: '12', cy: '16.5', r: '0.9', fill: 'currentColor', stroke: 'none' } }
    ],
    check_circle: [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
      { tag: 'path', attrs: { d: 'M8.5 12.2l2.3 2.3 4.8-5' } }
    ],
    info: [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
      { tag: 'line', attrs: { x1: '12', y1: '11', x2: '12', y2: '16.5' } },
      { tag: 'circle', attrs: { cx: '12', cy: '7.8', r: '0.9', fill: 'currentColor', stroke: 'none' } }
    ],
    dark_mode: [
      { tag: 'path', attrs: { d: 'M20 14.2A8.2 8.2 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2Z' } }
    ],
    light_mode: [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '4.2' } },
      { tag: 'line', attrs: { x1: '12', y1: '2.5', x2: '12', y2: '5' } },
      { tag: 'line', attrs: { x1: '12', y1: '19', x2: '12', y2: '21.5' } },
      { tag: 'line', attrs: { x1: '2.5', y1: '12', x2: '5', y2: '12' } },
      { tag: 'line', attrs: { x1: '19', y1: '12', x2: '21.5', y2: '12' } },
      { tag: 'line', attrs: { x1: '5.3', y1: '5.3', x2: '7', y2: '7' } },
      { tag: 'line', attrs: { x1: '17', y1: '17', x2: '18.7', y2: '18.7' } },
      { tag: 'line', attrs: { x1: '18.7', y1: '5.3', x2: '17', y2: '7' } },
      { tag: 'line', attrs: { x1: '7', y1: '17', x2: '5.3', y2: '18.7' } }
    ],
    location_on: [
      { tag: 'path', attrs: { d: 'M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z' } },
      { tag: 'circle', attrs: { cx: '12', cy: '10', r: '2.4' } }
    ],
    open_in_new: [
      { tag: 'path', attrs: { d: 'M14 4h6v6' } },
      { tag: 'line', attrs: { x1: '20', y1: '4', x2: '11', y2: '13' } },
      { tag: 'path', attrs: { d: 'M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4' } }
    ]
  };

  function createIconElement(name, size) {
    var shapes = ICON_SHAPES[name] || ICON_SHAPES.partly_cloudy_day;
    var sizeClass = size ? 'icon-' + size : 'icon-md';

    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'svg-icon ' + sizeClass);

    shapes.forEach(function (shape) {
      var el = document.createElementNS(SVG_NS, shape.tag);
      Object.keys(shape.attrs).forEach(function (key) {
        el.setAttribute(key, shape.attrs[key]);
      });
      svg.appendChild(el);
    });

    return svg;
  }

  function setContainerIcon(container, name, size) {
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(createIconElement(name, size));
  }

  function hydrateStaticIcons() {
    var nodes = document.querySelectorAll('[data-icon]');
    nodes.forEach(function (node) {
      var iconName = node.getAttribute('data-icon');
      var iconSize = node.getAttribute('data-icon-size') || 'md';
      setContainerIcon(node, iconName, iconSize);
    });
  }

  global.MeteoIcons = {
    create: createIconElement,
    set: setContainerIcon,
    hydrate: hydrateStaticIcons
  };
})(window);
