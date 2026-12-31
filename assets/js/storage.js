(function (global) {
  'use strict';

  var STORAGE_KEY = 'meteopiedra_ciudades_guardadas';
  var THEME_KEY = 'meteopiedra_tema';

  var DEFAULT_CITIES = [
    {
      id: 'madrid-espana',
      name: 'Madrid',
      country: 'España',
      admin1: 'Comunidad de Madrid',
      latitude: 40.4165,
      longitude: -3.7026,
      temp: null,
      code: null
    },
    {
      id: 'barcelona-espana',
      name: 'Barcelona',
      country: 'España',
      admin1: 'Cataluña',
      latitude: 41.3888,
      longitude: 2.159,
      temp: null,
      code: null
    }
  ];

  var memoryFallback = DEFAULT_CITIES.slice();

  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-');
  }

  function buildCityId(city) {
    var base = normalizeText(city.name);
    var country = normalizeText(city.country);
    return country ? base + '-' + country : base;
  }

  function formatCityTitle(city) {
    return city.country ? city.name + ', ' + city.country : city.name;
  }

  function isSameCity(a, b) {
    if (!a || !b) return false;
    var idA = a.id || buildCityId(a);
    var idB = b.id || buildCityId(b);
    if (idA === idB) return true;

    if (
      typeof a.latitude === 'number' &&
      typeof b.latitude === 'number' &&
      typeof a.longitude === 'number' &&
      typeof b.longitude === 'number'
    ) {
      var latDiff = Math.abs(a.latitude - b.latitude);
      var lonDiff = Math.abs(a.longitude - b.longitude);
      if (latDiff < 0.05 && lonDiff < 0.05) {
        return true;
      }
    }
    return false;
  }

  function loadCities() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memoryFallback = parsed.slice();
          return parsed;
        }
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CITIES));
      memoryFallback = DEFAULT_CITIES.slice();
      return DEFAULT_CITIES.slice();
    } catch (error) {
      return memoryFallback.slice();
    }
  }

  function saveCities(cities) {
    var safeList = Array.isArray(cities) ? cities.slice() : [];
    memoryFallback = safeList;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeList));
    } catch (error) {
      // Mantiene copia en memoria si localStorage no está disponible
    }
  }

  function loadTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (error) {
      // Sin acceso a localStorage
    }
    return null;
  }

  function saveTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') return;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      // Sin acceso a localStorage
    }
  }

  global.MeteoStorage = {
    DEFAULT_CITIES: DEFAULT_CITIES,
    buildCityId: buildCityId,
    formatCityTitle: formatCityTitle,
    isSameCity: isSameCity,
    loadCities: loadCities,
    saveCities: saveCities,
    loadTheme: loadTheme,
    saveTheme: saveTheme
  };
})(window);
