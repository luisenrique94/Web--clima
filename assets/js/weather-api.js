(function (global) {
  'use strict';

  var GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
  var FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

  /**
   * Traduce los códigos meteorológicos WMO de Open-Meteo a español y su icono local.
   */
  function mapWeatherCode(code) {
    if (code === 0) return { label: 'Despejado', icon: 'sunny' };
    if (code === 1) return { label: 'Mayormente despejado', icon: 'partly_cloudy_day' };
    if (code === 2) return { label: 'Poco nuboso', icon: 'partly_cloudy_day' };
    if (code === 3) return { label: 'Nublado', icon: 'cloud' };
    if (code === 45 || code === 48) return { label: 'Niebla', icon: 'foggy' };
    if (code >= 51 && code <= 55) return { label: 'Llovizna', icon: 'rainy' };
    if (code === 56 || code === 57) return { label: 'Llovizna helada', icon: 'rainy' };
    if (code >= 61 && code <= 65) return { label: 'Lluvia', icon: 'rainy' };
    if (code === 66 || code === 67) return { label: 'Lluvia helada', icon: 'rainy' };
    if (code >= 71 && code <= 77) return { label: 'Nieve', icon: 'ac_unit' };
    if (code >= 80 && code <= 82) return { label: 'Chubascos', icon: 'rainy' };
    if (code === 85 || code === 86) return { label: 'Nevadas', icon: 'ac_unit' };
    if (code >= 95 && code <= 99) return { label: 'Tormenta', icon: 'thunderstorm' };
    return { label: 'Variable', icon: 'partly_cloudy_day' };
  }

  /**
   * Busca ciudades en Open-Meteo Geocoding API en español.
   */
  function searchCities(query, count) {
    var limit = typeof count === 'number' ? count : 5;
    var url =
      GEOCODING_URL +
      '?name=' + encodeURIComponent(query) +
      '&count=' + encodeURIComponent(String(limit)) +
      '&language=es&format=json';

    return fetch(url)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Error de red al buscar la ciudad');
        }
        return response.json();
      })
      .then(function (data) {
        return Array.isArray(data.results) ? data.results : [];
      });
  }

  /**
   * Obtiene el clima actual y la previsión de las próximas 24 horas para una ciudad.
   */
  function fetchForecast(latitude, longitude) {
    var url =
      FORECAST_URL +
      '?latitude=' + encodeURIComponent(String(latitude)) +
      '&longitude=' + encodeURIComponent(String(longitude)) +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m' +
      '&forecast_days=2&timezone=auto';

    return fetch(url).then(function (response) {
      if (!response.ok) {
        throw new Error('Error de red al obtener el pronóstico');
      }
      return response.json();
    });
  }

  /**
   * Obtiene únicamente el clima actual (rápido) para actualizar las temperaturas de guardadas.
   */
  function fetchCurrentSummary(latitude, longitude) {
    var url =
      FORECAST_URL +
      '?latitude=' + encodeURIComponent(String(latitude)) +
      '&longitude=' + encodeURIComponent(String(longitude)) +
      '&current=temperature_2m,weather_code&timezone=auto';

    return fetch(url).then(function (response) {
      if (!response.ok) {
        throw new Error('Error al actualizar resumen');
      }
      return response.json();
    });
  }

  global.MeteoAPI = {
    mapWeatherCode: mapWeatherCode,
    searchCities: searchCities,
    fetchForecast: fetchForecast,
    fetchCurrentSummary: fetchCurrentSummary
  };
})(window);
