(function () {
  'use strict';

  var Icons = window.MeteoIcons;
  var API = window.MeteoAPI;
  var Storage = window.MeteoStorage;

  var state = {
    currentCity: {
      id: Storage.DEFAULT_CITIES[0].id,
      name: Storage.DEFAULT_CITIES[0].name,
      country: Storage.DEFAULT_CITIES[0].country,
      admin1: Storage.DEFAULT_CITIES[0].admin1,
      latitude: Storage.DEFAULT_CITIES[0].latitude,
      longitude: Storage.DEFAULT_CITIES[0].longitude,
      temp: null,
      code: null
    },
    hourlyItems: [],
    hourlyViewMode: 'grid',
    savedCities: [],
    mainDebounce: null,
    modalDebounce: null,
    mainRequestToken: 0,
    modalRequestToken: 0,
    weatherRequestToken: 0,
    loadedMapKey: null
  };

  /* ========================================================================
     Referencias DOM
     ======================================================================== */

  var brandLink = document.getElementById('brand-link');
  var themeToggleBtn = document.getElementById('theme-toggle-btn');
  var themeToggleIcon = document.getElementById('theme-toggle-icon');
  var themeToggleLabel = document.getElementById('theme-toggle-label');

  // Buscador principal
  var searchForm = document.getElementById('search-form');
  var cityInput = document.getElementById('city-input');
  var suggestionsList = document.getElementById('suggestions-list');

  // Feedback principal
  var feedbackBanner = document.getElementById('feedback-banner');

  // Clima actual
  var currentCard = document.getElementById('current-weather-card');
  var currentHeading = document.getElementById('current-weather-heading');
  var currentDescription = document.getElementById('current-description');
  var currentUpdated = document.getElementById('current-updated');
  var currentIcon = document.getElementById('current-icon');
  var currentTemp = document.getElementById('current-temp');
  var currentFeelsLike = document.getElementById('current-feels-like');
  var currentHumidity = document.getElementById('current-humidity');
  var currentWind = document.getElementById('current-wind');

  // Mapa de Google Maps
  var cityMapSection = document.getElementById('city-map-section');
  var cityMapHeading = document.getElementById('city-map-heading');
  var cityMapSubtitle = document.getElementById('city-map-subtitle');
  var cityMapContainer = document.getElementById('city-map-container');
  var cityMapExternalLink = document.getElementById('city-map-external-link');

  // Pronóstico 24 horas
  var hourlyCard = document.getElementById('hourly-weather-card');
  var hourlySubtitle = document.getElementById('hourly-city-subtitle');
  var hourlyGrid = document.getElementById('hourly-grid');
  var hourlyDetailWrapper = document.getElementById('hourly-detail-wrapper');
  var hourlyDetailBody = document.getElementById('hourly-detail-body');
  var toggleHourlyViewBtn = document.getElementById('toggle-hourly-view-btn');
  var toggleHourlyViewLabel = document.getElementById('toggle-hourly-view-label');
  var toggleHourlyViewIcon = document.getElementById('toggle-hourly-view-icon');

  // Botón guardar ciudad actual
  var saveCityBtn = document.getElementById('save-city-btn');
  var saveCityIcon = document.getElementById('save-city-icon');
  var saveCityLabel = document.getElementById('save-city-label');

  // Barra lateral de ciudades guardadas
  var savedCitiesList = document.getElementById('saved-cities-list');
  var savedCountBadge = document.getElementById('saved-count-badge');
  var savedEmptyState = document.getElementById('saved-empty-state');
  var openManageModalBtn = document.getElementById('open-manage-modal-btn');

  // Modal de gestión y añadido de localidades
  var manageModal = document.getElementById('manage-cities-modal');
  var closeManageModalBtn = document.getElementById('close-manage-modal-btn');
  var modalDoneBtn = document.getElementById('modal-done-btn');
  var modalFeedback = document.getElementById('modal-feedback');
  var modalAddForm = document.getElementById('modal-add-form');
  var modalCityInput = document.getElementById('modal-city-input');
  var modalSuggestionsList = document.getElementById('modal-suggestions-list');
  var modalCountBadge = document.getElementById('modal-count-badge');
  var modalSavedList = document.getElementById('modal-saved-list');
  var modalEmptyState = document.getElementById('modal-empty-state');
  var clearAllBtn = document.getElementById('clear-all-btn');
  var clearAllConfirm = document.getElementById('clear-all-confirm');
  var confirmClearAllBtn = document.getElementById('confirm-clear-all-btn');
  var cancelClearAllBtn = document.getElementById('cancel-clear-all-btn');

  /* ========================================================================
     Tema claro y oscuro
     ======================================================================== */

  function getActiveTheme() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') {
      return attr;
    }
    return 'light';
  }

  function applyTheme(theme) {
    var nextTheme = theme === 'dark' ? 'dark' : 'light';
    var isDark = nextTheme === 'dark';

    document.documentElement.setAttribute('data-theme', nextTheme);
    themeToggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    themeToggleBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    Icons.set(themeToggleIcon, isDark ? 'light_mode' : 'dark_mode', 'xs');
    themeToggleLabel.textContent = isDark ? 'Claro' : 'Oscuro';
  }

  function initTheme() {
    var storedTheme = Storage.loadTheme();
    applyTheme(storedTheme || 'light');
  }

  /* ========================================================================
     Utilidades DOM (sin innerHTML)
     ======================================================================== */

  function clearElement(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }

  function showBanner(container, message, type) {
    clearElement(container);

    var isError = type === 'error';
    container.setAttribute('role', isError ? 'alert' : 'status');
    container.className = 'feedback-banner ' + (isError ? 'feedback-banner--error' : 'feedback-banner--success');

    var content = document.createElement('div');
    content.className = 'feedback-content';

    var iconWrap = document.createElement('span');
    iconWrap.className = 'feedback-icon';
    iconWrap.appendChild(Icons.create(isError ? 'error' : 'check_circle', 'sm'));

    var textEl = document.createElement('span');
    textEl.className = 'feedback-message';
    textEl.textContent = message;

    content.appendChild(iconWrap);
    content.appendChild(textEl);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'icon-btn feedback-close';
    closeBtn.setAttribute('aria-label', 'Cerrar aviso');
    closeBtn.appendChild(Icons.create('close', 'xs'));
    closeBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      container.hidden = true;
    });

    container.appendChild(content);
    container.appendChild(closeBtn);
    container.hidden = false;
  }

  function hideBanner(container) {
    container.hidden = true;
  }

  function normalizeCityObject(rawCity) {
    var normalized = {
      id: rawCity.id || Storage.buildCityId(rawCity),
      name: rawCity.name,
      country: rawCity.country || '',
      admin1: rawCity.admin1 || '',
      latitude: Number(rawCity.latitude),
      longitude: Number(rawCity.longitude),
      temp: typeof rawCity.temp === 'number' ? rawCity.temp : null,
      code: typeof rawCity.code === 'number' ? rawCity.code : null
    };
    return normalized;
  }

  function findSavedCityIndex(city) {
    return state.savedCities.findIndex(function (saved) {
      return Storage.isSameCity(saved, city);
    });
  }

  function isCitySaved(city) {
    return findSavedCityIndex(city) !== -1;
  }

  function formatRegionText(item) {
    var parts = [];
    if (item.admin1) parts.push(item.admin1);
    if (item.country) parts.push(item.country);
    return parts.join(', ');
  }

  function formatLocalHour(isoDateTime) {
    if (!isoDateTime || isoDateTime.indexOf('T') === -1) {
      return '';
    }
    return isoDateTime.split('T')[1].slice(0, 5);
  }

  /* ========================================================================
     Gestión de lista de ciudades guardadas
     ======================================================================== */

  function addCityToSaved(rawCity, source) {
    var city = normalizeCityObject(rawCity);
    var bannerTarget = source === 'modal' ? modalFeedback : feedbackBanner;

    if (isCitySaved(city)) {
      showBanner(
        bannerTarget,
        '«' + city.name + '» ya está en tu lista de ciudades guardadas.',
        'error'
      );
      return false;
    }

    state.savedCities.unshift(city);
    Storage.saveCities(state.savedCities);
    renderSavedLists();
    updateSaveButtonState();

    showBanner(
      bannerTarget,
      '«' + Storage.formatCityTitle(city) + '» se ha añadido a tus localidades guardadas.',
      'success'
    );

    if (city.temp === null) {
      refreshSingleSavedCitySummary(city);
    }

    return true;
  }

  function removeCityFromSaved(city, source) {
    state.savedCities = state.savedCities.filter(function (saved) {
      return !Storage.isSameCity(saved, city);
    });
    Storage.saveCities(state.savedCities);
    resetClearAllConfirm();
    renderSavedLists();
    updateSaveButtonState();

    var bannerTarget = source === 'modal' ? modalFeedback : feedbackBanner;
    showBanner(
      bannerTarget,
      'Se eliminó «' + city.name + '» de tus ciudades guardadas.',
      'success'
    );
  }

  function clearAllSavedCities() {
    state.savedCities = [];
    Storage.saveCities(state.savedCities);
    resetClearAllConfirm();
    renderSavedLists();
    updateSaveButtonState();
    showBanner(modalFeedback, 'Se han eliminado todas las localidades guardadas.', 'success');
  }

  function resetClearAllConfirm() {
    clearAllConfirm.hidden = true;
    clearAllBtn.hidden = state.savedCities.length === 0;
  }

  function updateSavedCityWeather(city, temp, code) {
    var updated = false;
    state.savedCities = state.savedCities.map(function (saved) {
      if (Storage.isSameCity(saved, city)) {
        updated = true;
        return Object.assign({}, saved, { temp: temp, code: code });
      }
      return saved;
    });

    if (updated) {
      Storage.saveCities(state.savedCities);
      renderSavedLists();
    }
  }

  function refreshSingleSavedCitySummary(city) {
    API.fetchCurrentSummary(city.latitude, city.longitude)
      .then(function (data) {
        if (data && data.current) {
          updateSavedCityWeather(city, data.current.temperature_2m, data.current.weather_code);
        }
      })
      .catch(function () {
        // Silencioso si no hay conexión temporalmente
      });
  }

  function refreshAllSavedCitySummaries() {
    state.savedCities.forEach(function (city) {
      if (!Storage.isSameCity(city, state.currentCity)) {
        refreshSingleSavedCitySummary(city);
      }
    });
  }

  /* ========================================================================
     Renderizado: Botón guardar y listas de ciudades
     ======================================================================== */

  function updateSaveButtonState() {
    var saved = isCitySaved(state.currentCity);
    if (saved) {
      saveCityBtn.className = 'btn btn-saved btn-compact';
      saveCityBtn.setAttribute('aria-pressed', 'true');
      Icons.set(saveCityIcon, 'bookmark_added', 'xs');
      saveCityLabel.textContent = 'Guardada';
    } else {
      saveCityBtn.className = 'btn btn-primary btn-compact';
      saveCityBtn.setAttribute('aria-pressed', 'false');
      Icons.set(saveCityIcon, 'bookmark_add', 'xs');
      saveCityLabel.textContent = 'Guardar ciudad';
    }
  }

  function createSavedCityListItem(city, isModal) {
    var li = document.createElement('li');
    li.className = 'saved-city-item';
    if (Storage.isSameCity(city, state.currentCity)) {
      li.classList.add('is-selected');
    }

    var selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'saved-city-select';
    selectBtn.setAttribute('aria-label', 'Ver tiempo de ' + Storage.formatCityTitle(city));

    var infoGroup = document.createElement('div');
    infoGroup.className = 'saved-city-info';

    var nameEl = document.createElement('span');
    nameEl.className = 'saved-city-name';
    nameEl.textContent = city.name;

    var countryEl = document.createElement('span');
    countryEl.className = 'saved-city-country';
    countryEl.textContent = formatRegionText(city) || city.country || '';

    infoGroup.appendChild(nameEl);
    infoGroup.appendChild(countryEl);

    var metaGroup = document.createElement('div');
    metaGroup.className = 'saved-city-meta';

    if (typeof city.code === 'number') {
      var mapped = API.mapWeatherCode(city.code);
      var iconSpan = document.createElement('span');
      iconSpan.className = 'saved-city-icon';
      iconSpan.setAttribute('title', mapped.label);
      iconSpan.appendChild(Icons.create(mapped.icon, 'xs'));
      metaGroup.appendChild(iconSpan);
    }

    var tempEl = document.createElement('span');
    tempEl.className = 'saved-city-temp';
    tempEl.textContent = typeof city.temp === 'number' ? Math.round(city.temp) + '°C' : '--°C';
    metaGroup.appendChild(tempEl);

    selectBtn.appendChild(infoGroup);
    selectBtn.appendChild(metaGroup);

    selectBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      hideBanner(feedbackBanner);
      loadWeatherForCity(city);
      if (isModal && manageModal.open) {
        closeManageModal();
      }
    });

    li.appendChild(selectBtn);

    if (isModal) {
      var actionsGroup = document.createElement('div');
      actionsGroup.className = 'modal-item-actions';

      var viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn btn-secondary btn-xs';
      viewBtn.textContent = 'Ver';
      viewBtn.setAttribute('aria-label', 'Ver el tiempo de ' + city.name);
      viewBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        hideBanner(feedbackBanner);
        loadWeatherForCity(city);
        closeManageModal();
      });

      var deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'icon-btn icon-btn-danger';
      deleteBtn.setAttribute('aria-label', 'Eliminar ' + city.name);
      deleteBtn.appendChild(Icons.create('delete', 'sm'));
      deleteBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        removeCityFromSaved(city, 'modal');
      });

      actionsGroup.appendChild(viewBtn);
      actionsGroup.appendChild(deleteBtn);
      li.appendChild(actionsGroup);
    } else {
      var sideDeleteBtn = document.createElement('button');
      sideDeleteBtn.type = 'button';
      sideDeleteBtn.className = 'icon-btn icon-btn-danger';
      sideDeleteBtn.setAttribute('aria-label', 'Eliminar ' + city.name);
      sideDeleteBtn.appendChild(Icons.create('delete', 'sm'));
      sideDeleteBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        removeCityFromSaved(city, 'main');
      });

      li.appendChild(sideDeleteBtn);
    }

    return li;
  }

  function renderSavedLists() {
    var countText = String(state.savedCities.length);
    var hasCities = state.savedCities.length > 0;

    // Barra lateral
    clearElement(savedCitiesList);
    savedCountBadge.textContent = countText;
    savedEmptyState.hidden = hasCities;
    state.savedCities.forEach(function (city) {
      savedCitiesList.appendChild(createSavedCityListItem(city, false));
    });

    // Modal
    clearElement(modalSavedList);
    modalCountBadge.textContent = countText;
    modalEmptyState.hidden = hasCities;
    if (!hasCities) {
      clearAllBtn.hidden = true;
      clearAllConfirm.hidden = true;
    } else if (clearAllConfirm.hidden) {
      clearAllBtn.hidden = false;
    }

    state.savedCities.forEach(function (city) {
      modalSavedList.appendChild(createSavedCityListItem(city, true));
    });
  }

  /* ========================================================================
     Mapa de Google Maps (iframe creado bajo demanda, sin innerHTML)
     ======================================================================== */

  function hasValidCoordinates(city) {
    return (
      city &&
      typeof city.latitude === 'number' &&
      !isNaN(city.latitude) &&
      typeof city.longitude === 'number' &&
      !isNaN(city.longitude)
    );
  }

  function renderCityMap(city) {
    if (!hasValidCoordinates(city)) {
      state.loadedMapKey = null;
      clearElement(cityMapContainer);
      cityMapSection.hidden = true;
      return;
    }

    var lat = Number(city.latitude).toFixed(4);
    var lon = Number(city.longitude).toFixed(4);
    var coords = lat + ',' + lon;
    var title = Storage.formatCityTitle(city);
    var mapKey = coords;
    var embedUrl = 'https://maps.google.com/maps?q=' + coords + '&z=11&hl=es&output=embed';
    var externalUrl = 'https://www.google.com/maps?q=' + coords + '&hl=es';

    cityMapHeading.textContent = 'Mapa de ' + city.name;
    cityMapSubtitle.textContent = 'Ubicación aproximada de ' + title + ' (' + lat + ', ' + lon + ')';
    cityMapExternalLink.href = externalUrl;
    cityMapSection.hidden = false;

    if (state.loadedMapKey === mapKey && cityMapContainer.querySelector('iframe')) {
      return;
    }

    state.loadedMapKey = mapKey;
    clearElement(cityMapContainer);

    var iframe = document.createElement('iframe');
    iframe.className = 'map-iframe';
    iframe.src = embedUrl;
    iframe.title = 'Mapa de ubicación de ' + title;
    iframe.loading = 'lazy';
    iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    iframe.setAttribute('allowfullscreen', '');

    cityMapContainer.appendChild(iframe);
  }

  /* ========================================================================
     Renderizado: Clima actual y pronóstico 24 horas
     ======================================================================== */

  function setLoadingState(isLoading) {
    currentCard.classList.toggle('is-loading', isLoading);
    hourlyCard.classList.toggle('is-loading', isLoading);
    currentCard.setAttribute('aria-busy', isLoading ? 'true' : 'false');
    hourlyCard.setAttribute('aria-busy', isLoading ? 'true' : 'false');
  }

  function renderHourlyGrid(items) {
    clearElement(hourlyGrid);

    items.forEach(function (item, index) {
      var card = document.createElement('div');
      card.className = index === 0 ? 'hour-card is-now' : 'hour-card';

      var timeEl = document.createElement('span');
      timeEl.className = 'hour-time';
      timeEl.textContent = item.hour;

      var iconWrap = document.createElement('span');
      iconWrap.className = 'hour-icon';
      iconWrap.appendChild(Icons.create(item.icon, 'md'));

      var tempEl = document.createElement('span');
      tempEl.className = 'hour-temp';
      tempEl.textContent = Math.round(item.temp) + '°C';

      var labelEl = document.createElement('span');
      labelEl.className = 'hour-label';
      labelEl.textContent = item.label;

      card.appendChild(timeEl);
      card.appendChild(iconWrap);
      card.appendChild(tempEl);
      card.appendChild(labelEl);
      hourlyGrid.appendChild(card);
    });
  }

  function renderHourlyTable(items) {
    clearElement(hourlyDetailBody);

    items.forEach(function (item, index) {
      var tr = document.createElement('tr');
      if (index === 0) {
        tr.className = 'is-now';
      }

      var tdHour = document.createElement('td');
      tdHour.className = 'table-mono';
      tdHour.textContent = item.hour;

      var tdCond = document.createElement('td');
      var condWrap = document.createElement('span');
      condWrap.className = 'table-condition';
      var condIcon = document.createElement('span');
      condIcon.className = 'table-condition-icon';
      condIcon.appendChild(Icons.create(item.icon, 'xs'));
      var condText = document.createElement('span');
      condText.textContent = item.label;
      condWrap.appendChild(condIcon);
      condWrap.appendChild(condText);
      tdCond.appendChild(condWrap);

      var tdTemp = document.createElement('td');
      tdTemp.className = 'table-mono';
      tdTemp.textContent = Math.round(item.temp) + '°C';

      var tdFeels = document.createElement('td');
      tdFeels.className = 'table-mono';
      tdFeels.textContent = typeof item.feelsLike === 'number' ? Math.round(item.feelsLike) + '°C' : '--°C';

      var tdHum = document.createElement('td');
      tdHum.className = 'table-mono';
      tdHum.textContent = typeof item.humidity === 'number' ? Math.round(item.humidity) + '%' : '--%';

      var tdWind = document.createElement('td');
      tdWind.className = 'table-mono';
      tdWind.textContent = typeof item.wind === 'number' ? Math.round(item.wind) + ' km/h' : '-- km/h';

      tr.appendChild(tdHour);
      tr.appendChild(tdCond);
      tr.appendChild(tdTemp);
      tr.appendChild(tdFeels);
      tr.appendChild(tdHum);
      tr.appendChild(tdWind);
      hourlyDetailBody.appendChild(tr);
    });
  }

  function updateHourlyViewMode() {
    var showDetail = state.hourlyViewMode === 'table';
    hourlyGrid.hidden = showDetail;
    hourlyDetailWrapper.hidden = !showDetail;
    toggleHourlyViewBtn.setAttribute('aria-expanded', showDetail ? 'true' : 'false');
    toggleHourlyViewLabel.textContent = showDetail ? 'Ver vista compacta' : 'Ver detalle hora a hora';
    Icons.set(toggleHourlyViewIcon, showDetail ? 'arrow_back' : 'arrow_forward', 'xs');
  }

  function extractNext24Hours(data) {
    var items = [];
    if (!data.hourly || !Array.isArray(data.hourly.time)) {
      return items;
    }

    var nowIso = (data.current && data.current.time) ? data.current.time : '';
    var startIdx = 0;

    if (nowIso) {
      var currentHourPrefix = nowIso.slice(0, 13);
      for (var i = 0; i < data.hourly.time.length; i++) {
        if (data.hourly.time[i].slice(0, 13) >= currentHourPrefix) {
          startIdx = i;
          break;
        }
      }
    }

    var endIdx = Math.min(startIdx + 24, data.hourly.time.length);
    for (var j = startIdx; j < endIdx; j++) {
      var code = Array.isArray(data.hourly.weather_code) ? data.hourly.weather_code[j] : 0;
      var mapped = API.mapWeatherCode(code);
      items.push({
        hour: formatLocalHour(data.hourly.time[j]),
        temp: data.hourly.temperature_2m[j],
        feelsLike: Array.isArray(data.hourly.apparent_temperature) ? data.hourly.apparent_temperature[j] : null,
        humidity: Array.isArray(data.hourly.relative_humidity_2m) ? data.hourly.relative_humidity_2m[j] : null,
        wind: Array.isArray(data.hourly.wind_speed_10m) ? data.hourly.wind_speed_10m[j] : null,
        icon: mapped.icon,
        label: mapped.label
      });
    }

    return items;
  }

  function applyForecastData(city, data) {
    var current = data.current;
    var mappedCurrent = API.mapWeatherCode(current.weather_code);

    state.currentCity = normalizeCityObject({
      id: city.id,
      name: city.name,
      country: city.country,
      admin1: city.admin1,
      latitude: city.latitude,
      longitude: city.longitude,
      temp: current.temperature_2m,
      code: current.weather_code
    });

    var fullTitle = Storage.formatCityTitle(state.currentCity);

    currentHeading.textContent = fullTitle;
    currentDescription.textContent = mappedCurrent.label;
    Icons.set(currentIcon, mappedCurrent.icon, 'lg');
    currentTemp.textContent = Math.round(current.temperature_2m) + '°C';
    currentFeelsLike.textContent = Math.round(current.apparent_temperature) + '°C';
    currentHumidity.textContent = Math.round(current.relative_humidity_2m) + '%';
    currentWind.textContent = Math.round(current.wind_speed_10m) + ' km/h';

    var localTime = formatLocalHour(current.time);
    if (localTime) {
      currentUpdated.textContent = 'Hora local: ' + localTime;
      currentUpdated.hidden = false;
    } else {
      currentUpdated.hidden = true;
    }

    hourlySubtitle.textContent = 'Previsión horaria para ' + fullTitle;

    state.hourlyItems = extractNext24Hours(data);
    renderHourlyGrid(state.hourlyItems);
    renderHourlyTable(state.hourlyItems);

    updateSavedCityWeather(state.currentCity, current.temperature_2m, current.weather_code);
    renderSavedLists();
    updateSaveButtonState();
  }

  function showHourlyPlaceholder(message) {
    clearElement(hourlyGrid);
    var note = document.createElement('p');
    note.className = 'hourly-placeholder';
    note.textContent = message;
    hourlyGrid.appendChild(note);
  }

  function resetCurrentMetrics() {
    state.hourlyItems = [];
    currentTemp.textContent = '--°C';
    currentFeelsLike.textContent = '--°C';
    currentHumidity.textContent = '--%';
    currentWind.textContent = '-- km/h';
    currentUpdated.hidden = true;
    Icons.set(currentIcon, 'partly_cloudy_day', 'lg');
    clearElement(hourlyDetailBody);
  }

  function loadWeatherForCity(rawCity) {
    var city = normalizeCityObject(rawCity);
    var token = ++state.weatherRequestToken;
    var previousCity = state.currentCity;
    var changedCity = !Storage.isSameCity(previousCity, city);

    state.currentCity = city;
    var title = Storage.formatCityTitle(city);
    currentHeading.textContent = title;
    hourlySubtitle.textContent = 'Previsión horaria para ' + title;
    renderCityMap(city);
    if (changedCity || state.hourlyItems.length === 0) {
      currentDescription.textContent = 'Consultando previsión…';
      showHourlyPlaceholder('Cargando previsión horaria para ' + title + '…');
      if (changedCity) {
        resetCurrentMetrics();
      }
    }
    setLoadingState(true);
    updateSaveButtonState();
    renderSavedLists();

    API.fetchForecast(city.latitude, city.longitude)
      .then(function (data) {
        if (token !== state.weatherRequestToken) return;
        applyForecastData(city, data);
      })
      .catch(function () {
        if (token !== state.weatherRequestToken) return;
        currentDescription.textContent = 'No se pudo obtener la previsión en este momento.';
        if (changedCity || state.hourlyItems.length === 0) {
          resetCurrentMetrics();
          showHourlyPlaceholder('Sin conexión con Open-Meteo. Comprueba tu red e inténtalo de nuevo.');
        }
        showBanner(
          feedbackBanner,
          'No se pudo conectar con Open-Meteo para consultar «' + title + '». Inténtalo de nuevo.',
          'error'
        );
      })
      .finally(function () {
        if (token === state.weatherRequestToken) {
          setLoadingState(false);
        }
      });
  }

  /* ========================================================================
     Sugerencias de autocompletado (reutilizable para buscador principal y modal)
     ======================================================================== */

  function hideSuggestions(listEl, inputEl) {
    listEl.hidden = true;
    clearElement(listEl);
    inputEl.setAttribute('aria-expanded', 'false');
    inputEl.removeAttribute('aria-activedescendant');
  }

  function renderSuggestions(results, listEl, inputEl, onSelect) {
    clearElement(listEl);

    if (!results || results.length === 0) {
      hideSuggestions(listEl, inputEl);
      return;
    }

    var prefix = listEl.id;
    results.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'suggestion-item';
      li.setAttribute('role', 'option');
      li.id = prefix + '-option-' + index;
      li.setAttribute('aria-selected', 'false');

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'suggestion-btn';

      var nameEl = document.createElement('span');
      nameEl.className = 'suggestion-name';
      nameEl.textContent = item.name;

      var regionEl = document.createElement('span');
      regionEl.className = 'suggestion-region';
      regionEl.textContent = formatRegionText(item);

      btn.appendChild(nameEl);
      btn.appendChild(regionEl);

      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        hideSuggestions(listEl, inputEl);
        onSelect(item);
      });

      li.appendChild(btn);
      listEl.appendChild(li);
    });

    listEl.hidden = false;
    inputEl.setAttribute('aria-expanded', 'true');
  }

  function bindSuggestionKeyboard(inputEl, listEl) {
    inputEl.addEventListener('keydown', function (ev) {
      if (listEl.hidden) return;

      var buttons = Array.prototype.slice.call(listEl.querySelectorAll('.suggestion-btn'));
      if (buttons.length === 0) return;

      var activeIndex = buttons.findIndex(function (btn) {
        return btn.classList.contains('is-active');
      });

      if (ev.key === 'Escape') {
        ev.preventDefault();
        hideSuggestions(listEl, inputEl);
        return;
      }

      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        var nextIndex = activeIndex < buttons.length - 1 ? activeIndex + 1 : 0;
        updateActiveSuggestion(buttons, nextIndex, inputEl);
        return;
      }

      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        var prevIndex = activeIndex > 0 ? activeIndex - 1 : buttons.length - 1;
        updateActiveSuggestion(buttons, prevIndex, inputEl);
        return;
      }

      if (ev.key === 'Enter' && activeIndex !== -1) {
        ev.preventDefault();
        buttons[activeIndex].click();
      }
    });
  }

  function updateActiveSuggestion(buttons, activeIndex, inputEl) {
    buttons.forEach(function (btn, idx) {
      var isActive = idx === activeIndex;
      btn.classList.toggle('is-active', isActive);
      btn.parentElement.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive) {
        inputEl.setAttribute('aria-activedescendant', btn.parentElement.id);
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  /* ========================================================================
     Control de la ventana modal (<dialog>)
     ======================================================================== */

  function openManageModal() {
    hideBanner(modalFeedback);
    hideSuggestions(modalSuggestionsList, modalCityInput);
    modalCityInput.value = '';
    resetClearAllConfirm();
    renderSavedLists();

    if (typeof manageModal.showModal === 'function') {
      manageModal.showModal();
    } else {
      manageModal.setAttribute('open', 'open');
    }

    modalCityInput.focus();
  }

  function closeManageModal() {
    hideSuggestions(modalSuggestionsList, modalCityInput);
    resetClearAllConfirm();
    if (typeof manageModal.close === 'function') {
      manageModal.close();
    } else {
      manageModal.removeAttribute('open');
    }
    openManageModalBtn.focus();
  }

  /* ========================================================================
     Eventos
     ======================================================================== */

  brandLink.addEventListener('click', function (ev) {
    ev.preventDefault();
    hideBanner(feedbackBanner);
    loadWeatherForCity(state.currentCity);
  });

  themeToggleBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    var nextTheme = getActiveTheme() === 'dark' ? 'light' : 'dark';
    Storage.saveTheme(nextTheme);
    applyTheme(nextTheme);
  });

  // Buscador principal: sugerencias al escribir
  cityInput.addEventListener('input', function () {
    var query = cityInput.value.trim();
    if (state.mainDebounce) {
      clearTimeout(state.mainDebounce);
    }
    if (query.length < 2) {
      hideSuggestions(suggestionsList, cityInput);
      return;
    }

    var token = ++state.mainRequestToken;
    state.mainDebounce = setTimeout(function () {
      API.searchCities(query, 5)
        .then(function (results) {
          if (token !== state.mainRequestToken) return;
          renderSuggestions(results, suggestionsList, cityInput, function (selected) {
            cityInput.value = selected.name;
            hideBanner(feedbackBanner);
            loadWeatherForCity(selected);
          });
        })
        .catch(function () {
          if (token !== state.mainRequestToken) return;
          hideSuggestions(suggestionsList, cityInput);
        });
    }, 250);
  });

  bindSuggestionKeyboard(cityInput, suggestionsList);

  // Buscador principal: submit
  searchForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    hideSuggestions(suggestionsList, cityInput);

    var query = cityInput.value.trim();
    if (!query) {
      showBanner(feedbackBanner, 'Escribe el nombre de una ciudad para buscar su previsión.', 'error');
      cityInput.focus();
      return;
    }

    API.searchCities(query, 1)
      .then(function (results) {
        if (results.length === 0) {
          showBanner(
            feedbackBanner,
            'No se encontró ninguna ciudad llamada «' + query + '». Comprueba el nombre e inténtalo de nuevo.',
            'error'
          );
          return;
        }
        hideBanner(feedbackBanner);
        cityInput.value = results[0].name;
        loadWeatherForCity(results[0]);
      })
      .catch(function () {
        showBanner(
          feedbackBanner,
          'No se pudo conectar con Open-Meteo en este momento. Inténtalo de nuevo más tarde.',
          'error'
        );
      });
  });

  // Guardar ciudad actual desde el panel de próximas 24 horas
  saveCityBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    addCityToSaved(state.currentCity, 'main');
  });

  // Alternar entre cuadrícula 24h y tabla detallada
  toggleHourlyViewBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    state.hourlyViewMode = state.hourlyViewMode === 'grid' ? 'table' : 'grid';
    updateHourlyViewMode();
  });

  // Abrir/cerrar modal
  openManageModalBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    openManageModal();
  });

  closeManageModalBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    closeManageModal();
  });

  modalDoneBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    closeManageModal();
  });

  manageModal.addEventListener('click', function (ev) {
    if (ev.target === manageModal) {
      closeManageModal();
    }
  });

  manageModal.addEventListener('cancel', function (ev) {
    ev.preventDefault();
    closeManageModal();
  });

  // Buscador dentro de la modal: sugerencias al escribir
  modalCityInput.addEventListener('input', function () {
    var query = modalCityInput.value.trim();
    if (state.modalDebounce) {
      clearTimeout(state.modalDebounce);
    }
    if (query.length < 2) {
      hideSuggestions(modalSuggestionsList, modalCityInput);
      return;
    }

    var token = ++state.modalRequestToken;
    state.modalDebounce = setTimeout(function () {
      API.searchCities(query, 5)
        .then(function (results) {
          if (token !== state.modalRequestToken) return;
          renderSuggestions(results, modalSuggestionsList, modalCityInput, function (selected) {
            var added = addCityToSaved(selected, 'modal');
            if (added) {
              modalCityInput.value = '';
            }
          });
        })
        .catch(function () {
          if (token !== state.modalRequestToken) return;
          hideSuggestions(modalSuggestionsList, modalCityInput);
        });
    }, 250);
  });

  bindSuggestionKeyboard(modalCityInput, modalSuggestionsList);

  // Formulario dentro de la modal: añadir ciudad
  modalAddForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    hideSuggestions(modalSuggestionsList, modalCityInput);

    var query = modalCityInput.value.trim();
    if (!query) {
      showBanner(modalFeedback, 'Escribe el nombre de una ciudad para añadirla a tu lista.', 'error');
      modalCityInput.focus();
      return;
    }

    API.searchCities(query, 1)
      .then(function (results) {
        if (results.length === 0) {
          showBanner(
            modalFeedback,
            'No se encontró ninguna localidad llamada «' + query + '». Revisa el nombre e inténtalo de nuevo.',
            'error'
          );
          return;
        }
        var added = addCityToSaved(results[0], 'modal');
        if (added) {
          modalCityInput.value = '';
        }
      })
      .catch(function () {
        showBanner(
          modalFeedback,
          'No se pudo conectar con Open-Meteo para buscar la localidad.',
          'error'
        );
      });
  });

  // Confirmación en línea para vaciar toda la lista (sin confirm)
  clearAllBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    clearAllBtn.hidden = true;
    clearAllConfirm.hidden = false;
    cancelClearAllBtn.focus();
  });

  confirmClearAllBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    clearAllSavedCities();
  });

  cancelClearAllBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    resetClearAllConfirm();
    clearAllBtn.focus();
  });

  // Cerrar desplegables al hacer clic fuera
  document.addEventListener('click', function (ev) {
    if (!searchForm.contains(ev.target) && !suggestionsList.contains(ev.target)) {
      hideSuggestions(suggestionsList, cityInput);
    }
    if (!modalAddForm.contains(ev.target) && !modalSuggestionsList.contains(ev.target)) {
      hideSuggestions(modalSuggestionsList, modalCityInput);
    }
  });

  /* ========================================================================
     Inicialización
     ======================================================================== */

  function init() {
    Icons.hydrate();
    initTheme();
    Icons.set(currentIcon, 'partly_cloudy_day', 'lg');
    updateHourlyViewMode();

    state.savedCities = Storage.loadCities().map(normalizeCityObject);
    if (state.savedCities.length > 0) {
      state.currentCity = state.savedCities[0];
    }

    renderSavedLists();
    updateSaveButtonState();
    loadWeatherForCity(state.currentCity);
    refreshAllSavedCitySummaries();
  }

  init();
})();
