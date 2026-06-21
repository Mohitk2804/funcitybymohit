const Storage = (() => {
    const STORAGE_KEYS = {
        MOVIES: 'funcity_movies',
        SCREENS: 'funcity_screens',
        SHOWS: 'funcity_shows',
        SETTINGS: 'funcity_settings',
        NOTIFICATIONS: 'funcity_notifications',
        THEME: 'funcity_theme',
    };

    const DEFAULT_SETTINGS = {
        theaterName: 'FUN CITY BIG CINEMA',
        openingTime: '09:00',
        closingTime: '23:00',
        cleaningBuffer: 15,
        theme: 'dark',
        logo: null,
    };

    const DEFAULT_SCREENS = [
        { id: 1, name: 'Screen 1', capacity: 150, type: 'Premium', formats: ['2D', '3D'], maintenanceMode: false },
        { id: 2, name: 'Screen 2', capacity: 150, type: 'Premium', formats: ['2D', '3D'], maintenanceMode: false },
        { id: 3, name: 'Screen 3', capacity: 120, type: 'XL', formats: ['2D', '3D', 'IMAX'], maintenanceMode: false },
        { id: 4, name: 'Screen 4', capacity: 120, type: 'XL', formats: ['2D', '3D', 'IMAX'], maintenanceMode: false },
        { id: 5, name: 'Screen 5', capacity: 100, type: 'Standard', formats: ['2D'], maintenanceMode: false },
        { id: 6, name: 'Screen 6', capacity: 100, type: 'Standard', formats: ['2D'], maintenanceMode: false },
        { id: 7, name: 'Screen 7', capacity: 80, type: 'Compact', formats: ['2D'], maintenanceMode: false },
        { id: 8, name: 'Screen 8', capacity: 80, type: 'Compact', formats: ['2D'], maintenanceMode: false },
    ];

    function init() {
        if (!getMovies()) {
            setMovies([]);
        }
        if (!getScreens()) {
            setScreens(DEFAULT_SCREENS);
        }
        if (!getShows()) {
            setShows([]);
        }
        if (!getSettings()) {
            setSettings(DEFAULT_SETTINGS);
        }
        if (!getNotifications()) {
            setNotifications([]);
        }
    }

    function getItem(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error(`Error getting item from storage: ${key}`, error);
            return null;
        }
    }

    function setItem(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error setting item in storage: ${key}`, error);
            return false;
        }
    }

    function removeItem(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing item from storage: ${key}`, error);
            return false;
        }
    }

    function clear() {
        try {
            Object.values(STORAGE_KEYS).forEach(key => removeItem(key));
            return true;
        } catch (error) {
            console.error('Error clearing storage', error);
            return false;
        }
    }

    function getMovies() {
        return getItem(STORAGE_KEYS.MOVIES) || [];
    }

    function setMovies(movies) {
        return setItem(STORAGE_KEYS.MOVIES, movies);
    }

    function addMovie(movie) {
        const movies = getMovies();
        movie.id = Date.now();
        movie.createdAt = new Date().toISOString();
        movies.push(movie);
        return setMovies(movies) ? movie : null;
    }

    function updateMovie(movieId, updates) {
        const movies = getMovies();
        const index = movies.findIndex(m => m.id === movieId);
        if (index !== -1) {
            movies[index] = { ...movies[index], ...updates, updatedAt: new Date().toISOString() };
            setMovies(movies);
            return movies[index];
        }
        return null;
    }

    function deleteMovie(movieId) {
        const movies = getMovies().filter(m => m.id !== movieId);
        setMovies(movies);
        return true;
    }

    function getMovieById(movieId) {
        return getMovies().find(m => m.id === movieId);
    }

    function getScreens() {
        return getItem(STORAGE_KEYS.SCREENS) || DEFAULT_SCREENS;
    }

    function setScreens(screens) {
        return setItem(STORAGE_KEYS.SCREENS, screens);
    }

    function addScreen(screen) {
        const screens = getScreens();
        screen.id = Date.now();
        screens.push(screen);
        return setScreens(screens) ? screen : null;
    }

    function updateScreen(screenId, updates) {
        const screens = getScreens();
        const index = screens.findIndex(s => s.id === screenId);
        if (index !== -1) {
            screens[index] = { ...screens[index], ...updates };
            setScreens(screens);
            return screens[index];
        }
        return null;
    }

    function deleteScreen(screenId) {
        const screens = getScreens().filter(s => s.id !== screenId);
        setScreens(screens);
        return true;
    }

    function getScreenById(screenId) {
        return getScreens().find(s => s.id === screenId);
    }

    function getShows() {
        return getItem(STORAGE_KEYS.SHOWS) || [];
    }

    function setShows(shows) {
        return setItem(STORAGE_KEYS.SHOWS, shows);
    }

    function addShow(show) {
        const shows = getShows();
        show.id = Date.now();
        show.createdAt = new Date().toISOString();
        shows.push(show);
        return setShows(shows) ? show : null;
    }

    function updateShow(showId, updates) {
        const shows = getShows();
        const index = shows.findIndex(s => s.id === showId);
        if (index !== -1) {
            shows[index] = { ...shows[index], ...updates, updatedAt: new Date().toISOString() };
            setShows(shows);
            return shows[index];
        }
        return null;
    }

    function deleteShow(showId) {
        const shows = getShows().filter(s => s.id !== showId);
        setShows(shows);
        return true;
    }

    function getShowById(showId) {
        return getShows().find(s => s.id === showId);
    }

    function getShowsByDate(date) {
        return getShows().filter(s => {
            const showDate = new Date(s.startTime).toDateString();
            return showDate === new Date(date).toDateString();
        });
    }

    function getShowsByScreen(screenId) {
        return getShows().filter(s => s.screenId === screenId);
    }

    function getShowsByMovie(movieId) {
        return getShows().filter(s => s.movieId === movieId);
    }

    function getShowsByScreenAndDate(screenId, date) {
        return getShows().filter(s => {
            const showDate = new Date(s.startTime).toDateString();
            return s.screenId === screenId && showDate === new Date(date).toDateString();
        });
    }

    function getSettings() {
        return getItem(STORAGE_KEYS.SETTINGS) || DEFAULT_SETTINGS;
    }

    function setSettings(settings) {
        return setItem(STORAGE_KEYS.SETTINGS, settings);
    }

    function updateSetting(key, value) {
        const settings = getSettings();
        settings[key] = value;
        return setSettings(settings);
    }

    function getNotifications() {
        return getItem(STORAGE_KEYS.NOTIFICATIONS) || [];
    }

    function setNotifications(notifications) {
        return setItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
    }

    function addNotification(notification) {
        const notifications = getNotifications();
        notification.id = Date.now();
        notification.timestamp = new Date().toISOString();
        notification.read = false;
        notifications.unshift(notification);
        if (notifications.length > 100) {
            notifications.pop();
        }
        return setNotifications(notifications) ? notification : null;
    }

    function clearNotifications() {
        return setNotifications([]);
    }

    function markNotificationAsRead(notificationId) {
        const notifications = getNotifications();
        const notification = notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
        }
        return setNotifications(notifications);
    }

    function getUnreadCount() {
        return getNotifications().filter(n => !n.read).length;
    }

    function setTheme(theme) {
        setItem(STORAGE_KEYS.THEME, theme);
    }

    function getTheme() {
        return getItem(STORAGE_KEYS.THEME) || 'dark';
    }

    function exportData() {
        return {
            movies: getMovies(),
            screens: getScreens(),
            shows: getShows(),
            settings: getSettings(),
            exportedAt: new Date().toISOString(),
        };
    }

    function importData(data) {
        try {
            if (data.movies) setMovies(data.movies);
            if (data.screens) setScreens(data.screens);
            if (data.shows) setShows(data.shows);
            if (data.settings) setSettings(data.settings);
            return true;
        } catch (error) {
            console.error('Error importing data', error);
            return false;
        }
    }

    return {
        init,
        getMovies,
        setMovies,
        addMovie,
        updateMovie,
        deleteMovie,
        getMovieById,
        getScreens,
        setScreens,
        addScreen,
        updateScreen,
        deleteScreen,
        getScreenById,
        getShows,
        setShows,
        addShow,
        updateShow,
        deleteShow,
        getShowById,
        getShowsByDate,
        getShowsByScreen,
        getShowsByMovie,
        getShowsByScreenAndDate,
        getSettings,
        setSettings,
        updateSetting,
        getNotifications,
        setNotifications,
        addNotification,
        clearNotifications,
        markNotificationAsRead,
        getUnreadCount,
        setTheme,
        getTheme,
        exportData,
        importData,
        clear,
    };
})();

Storage.init();
