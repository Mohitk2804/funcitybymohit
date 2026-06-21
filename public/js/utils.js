const Utils = (() => {
    function formatTime(time) {
        if (!time) return '--:--';
        if (typeof time === 'string') {
            return time;
        }
        const [hours, minutes] = String(time).split(':');
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }

    function formatDate(date) {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    }

    function formatDateTime(dateTime) {
        if (!dateTime) return '';
        const d = new Date(dateTime);
        return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    function getCurrentDate() {
        return new Date().toISOString().split('T')[0];
    }

    function getCurrentTime() {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }

    function getDateString(date) {
        if (!date) date = new Date();
        return date.toISOString().split('T')[0];
    }

    function getTimeFromDateTime(dateTime) {
        if (!dateTime) return '';
        const d = new Date(dateTime);
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function addMinutes(date, minutes) {
        const result = new Date(date);
        result.setMinutes(result.getMinutes() + minutes);
        return result;
    }

    function addHours(date, hours) {
        const result = new Date(date);
        result.setHours(result.getHours() + hours);
        return result;
    }

    function addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    function getDaysDifference(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    function getMinutesDifference(time1, time2) {
        const [h1, m1] = String(time1).split(':').map(Number);
        const [h2, m2] = String(time2).split(':').map(Number);
        return (h2 * 60 + m2) - (h1 * 60 + m1);
    }

    function timeToMinutes(time) {
        if (!time) return 0;
        const [hours, minutes] = String(time).split(':').map(Number);
        return hours * 60 + minutes;
    }

    function minutesToTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    }

    function getHoursDifference(startTime, endTime) {
        const start = timeToMinutes(startTime);
        const end = timeToMinutes(endTime);
        return (end - start) / 60;
    }

    function showToast(message, type = 'success', duration = 3000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.success}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close">×</button>
        `;

        container.appendChild(toast);

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.remove();
        });

        setTimeout(() => {
            toast.remove();
        }, duration);
    }

    function showLoading(show = true) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.toggle('active', show);
        }
    }

    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('modalOverlay');
        if (modal && overlay) {
            modal.classList.add('active');
            overlay.classList.add('active');
        }
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('modalOverlay');
        if (modal && overlay) {
            modal.classList.remove('active');
            overlay.classList.remove('active');
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        const overlay = document.getElementById('modalOverlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    }

    function formatNumber(num) {
        return new Intl.NumberFormat('en-US').format(num);
    }

    function truncateText(text, length) {
        if (!text) return '';
        return text.length > length ? text.substring(0, length) + '...' : text;
    }

    function debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func(...args), delay);
        };
    }

    function throttle(func, limit) {
        let inThrottle;
        return function (...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    function generateId() {
        return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    function generateColor(index) {
        const colors = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#14B8A6'];
        return colors[index % colors.length];
    }

    function getStatusColor(status) {
        const colors = {
            'live': '#10B981',
            'upcoming': '#2563EB',
            'completed': '#9CA3AF',
            'cancelled': '#F59E0B',
            'running': '#10B981',
            'on-hold': '#F59E0B',
            'released': '#9CA3AF',
        };
        return colors[status] || '#9CA3AF';
    }

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function validateUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    function getQueryParam(param) {
        const params = new URLSearchParams(window.location.search);
        return params.get(param);
    }

    function setQueryParam(param, value) {
        const params = new URLSearchParams(window.location.search);
        params.set(param, value);
        window.history.replaceState({}, '', `?${params.toString()}`);
    }

    function deleteQueryParam(param) {
        const params = new URLSearchParams(window.location.search);
        params.delete(param);
        window.history.replaceState({}, '', `?${params.toString()}`);
    }

    function downloadFile(data, filename, type = 'application/json') {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function downloadJSON(data, filename = 'data.json') {
        downloadFile(JSON.stringify(data, null, 2), filename, 'application/json');
    }

    function downloadCSV(headers, rows, filename = 'data.csv') {
        let csv = headers.join(',') + '\n';
        rows.forEach(row => {
            csv += row.map(cell => `"${cell}"`).join(',') + '\n';
        });
        downloadFile(csv, filename, 'text/csv');
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copied to clipboard', 'success');
        }).catch(() => {
            showToast('Failed to copy', 'error');
        });
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function cloneDeep(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function groupBy(array, key) {
        return array.reduce((result, item) => {
            const group = item[key];
            if (!result[group]) result[group] = [];
            result[group].push(item);
            return result;
        }, {});
    }

    function sortBy(array, key, order = 'asc') {
        return [...array].sort((a, b) => {
            if (a[key] < b[key]) return order === 'asc' ? -1 : 1;
            if (a[key] > b[key]) return order === 'asc' ? 1 : -1;
            return 0;
        });
    }

    function filterBy(array, key, value) {
        return array.filter(item => item[key] === value);
    }

    function unique(array, key) {
        const seen = new Set();
        return array.filter(item => {
            const value = key ? item[key] : item;
            if (seen.has(value)) return false;
            seen.add(value);
            return true;
        });
    }

    function flatten(array) {
        return array.reduce((flat, item) => {
            return flat.concat(Array.isArray(item) ? flatten(item) : item);
        }, []);
    }

    function isEmpty(obj) {
        return !obj || Object.keys(obj).length === 0;
    }

    function isEqual(obj1, obj2) {
        return JSON.stringify(obj1) === JSON.stringify(obj2);
    }

    function updateDOM(elementId, content) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = content;
        }
    }

    function addClass(element, className) {
        if (element) element.classList.add(className);
    }

    function removeClass(element, className) {
        if (element) element.classList.remove(className);
    }

    function toggleClass(element, className) {
        if (element) element.classList.toggle(className);
    }

    function hasClass(element, className) {
        return element ? element.classList.contains(className) : false;
    }

    function selectElements(selector) {
        return document.querySelectorAll(selector);
    }

    function selectElement(selector) {
        return document.querySelector(selector);
    }

    return {
        formatTime,
        formatDate,
        formatDateTime,
        getCurrentDate,
        getCurrentTime,
        getDateString,
        getTimeFromDateTime,
        addMinutes,
        addHours,
        addDays,
        getDaysDifference,
        getMinutesDifference,
        timeToMinutes,
        minutesToTime,
        getHoursDifference,
        showToast,
        showLoading,
        openModal,
        closeModal,
        closeAllModals,
        formatCurrency,
        formatNumber,
        truncateText,
        debounce,
        throttle,
        generateId,
        generateColor,
        getStatusColor,
        validateEmail,
        validateUrl,
        getQueryParam,
        setQueryParam,
        deleteQueryParam,
        downloadFile,
        downloadJSON,
        downloadCSV,
        copyToClipboard,
        sleep,
        getRandomInt,
        cloneDeep,
        groupBy,
        sortBy,
        filterBy,
        unique,
        flatten,
        isEmpty,
        isEqual,
        updateDOM,
        addClass,
        removeClass,
        toggleClass,
        hasClass,
        selectElements,
        selectElement,
    };
})();
