const MovieManager = (() => {
    let currentFilter = {
        language: null,
        format: null,
        priority: null,
        status: null,
        search: '',
    };

    let currentSort = { key: 'name', order: 'asc' };
    let currentView = 'table';

    function renderMoviesSection() {
        const container = document.getElementById('moviesContent');
        const movies = Storage.getMovies();

        let html = `
            <div class="filter-panel">
                <div class="filter-header">
                    <h3 class="filter-title">Filters & Search</h3>
                    <button class="filter-reset">Reset All</button>
                </div>
                <div class="filter-group">
                    <div class="filter-item">
                        <label class="filter-label">Search</label>
                        <input type="text" class="filter-input" id="movieSearch" placeholder="Search movies...">
                    </div>
                    <div class="filter-item">
                        <label class="filter-label">Language</label>
                        <select class="filter-select" id="filterLanguage">
                            <option value="">All Languages</option>
                            <option value="English">English</option>
                            <option value="Hindi">Hindi</option>
                            <option value="Tamil">Tamil</option>
                            <option value="Telugu">Telugu</option>
                            <option value="Kannada">Kannada</option>
                            <option value="Malayalam">Malayalam</option>
                        </select>
                    </div>
                    <div class="filter-item">
                        <label class="filter-label">Format</label>
                        <select class="filter-select" id="filterFormat">
                            <option value="">All Formats</option>
                            <option value="2D">2D</option>
                            <option value="3D">3D</option>
                            <option value="IMAX">IMAX</option>
                        </select>
                    </div>
                    <div class="filter-item">
                        <label class="filter-label">Priority</label>
                        <select class="filter-select" id="filterPriority">
                            <option value="">All Priorities</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </select>
                    </div>
                    <div class="filter-item">
                        <label class="filter-label">Status</label>
                        <select class="filter-select" id="filterStatus">
                            <option value="">All Status</option>
                            <option value="Running">Running</option>
                            <option value="Upcoming">Upcoming</option>
                            <option value="Hold">Hold</option>
                            <option value="Released">Released</option>
                        </select>
                    </div>
                </div>
            </div>

            <div class="sort-controls">
                <button class="sort-btn" data-sort="name">📝 Name</button>
                <button class="sort-btn" data-sort="runtime">⏱️ Runtime</button>
                <button class="sort-btn" data-sort="priority">⭐ Priority</button>
                <button class="sort-btn" data-sort="occupancy">👥 Occupancy</button>
            </div>

            ${movies.length > 0 ? renderMovieStats(movies) : ''}

            <div class="view-toggle-container" style="margin-bottom: 16px;">
                <div class="sort-controls">
                    <button class="view-toggle active" data-view="table">📋 Table</button>
                    <button class="view-toggle" data-view="grid">🎯 Grid</button>
                </div>
            </div>
        `;

        if (movies.length === 0) {
            html += `
                <div class="empty-state">
                    <div class="empty-icon">🎬</div>
                    <h3 class="empty-title">No Movies Yet</h3>
                    <p class="empty-description">Start by adding your first movie to the system.</p>
                </div>
            `;
        } else {
            const filtered = getFilteredMovies(movies);
            if (filtered.length === 0) {
                html += `
                    <div class="empty-state">
                        <div class="empty-icon">🔍</div>
                        <h3 class="empty-title">No Movies Found</h3>
                        <p class="empty-description">Try adjusting your filters.</p>
                    </div>
                `;
            } else if (currentView === 'table') {
                html += renderMoviesTable(filtered);
            } else {
                html += renderMoviesGrid(filtered);
            }
        }

        container.innerHTML = html;
        attachMovieEventListeners();
    }

    function renderMovieStats(movies) {
        const running = movies.filter(m => m.status === 'Running').length;
        const upcoming = movies.filter(m => m.status === 'Upcoming').length;
        const formats = new Set();
        movies.forEach(m => {
            if (m.formats) m.formats.forEach(f => formats.add(f));
        });

        return `
            <div class="movie-stats">
                <div class="stat-item">
                    <div class="stat-item-icon">🎬</div>
                    <div class="stat-item-value">${movies.length}</div>
                    <div class="stat-item-label">Total Movies</div>
                </div>
                <div class="stat-item">
                    <div class="stat-item-icon">▶️</div>
                    <div class="stat-item-value">${running}</div>
                    <div class="stat-item-label">Running</div>
                </div>
                <div class="stat-item">
                    <div class="stat-item-icon">⏳</div>
                    <div class="stat-item-value">${upcoming}</div>
                    <div class="stat-item-label">Upcoming</div>
                </div>
                <div class="stat-item">
                    <div class="stat-item-icon">📹</div>
                    <div class="stat-item-value">${formats.size}</div>
                    <div class="stat-item-label">Formats</div>
                </div>
            </div>
        `;
    }

    function renderMoviesTable(movies) {
        let html = `
            <div class="movies-table">
                <div class="movies-table-header">
                    <div></div>
                    <div>Movie Name</div>
                    <div>Runtime</div>
                    <div>Language</div>
                    <div>Format</div>
                    <div>Priority</div>
                    <div>Status</div>
                    <div>Actions</div>
                </div>
                <div class="movies-table-body">
        `;

        movies.forEach(movie => {
            const priorityClass = `priority-${movie.priority.toLowerCase()}`;
            const statusClass = `status-${movie.status.toLowerCase()}`;

            html += `
                <div class="movie-row">
                    <div style="text-align: center;">🎬</div>
                    <div>
                        <div class="movie-name">${movie.name}</div>
                        <div class="movie-meta">${movie.genre || 'N/A'}</div>
                    </div>
                    <div class="movie-runtime">${movie.runtime}m</div>
                    <div class="movie-language">🗣️ ${movie.language}</div>
                    <div class="movie-format-tags">
                        ${(movie.formats || []).map(f => `<span class="format-tag ${f.toLowerCase()}">${f}</span>`).join('')}
                    </div>
                    <div>
                        <span class="priority-badge ${priorityClass}">
                            ${movie.priority}
                        </span>
                    </div>
                    <div>
                        <span class="status-badge ${statusClass}">
                            ${movie.status}
                        </span>
                    </div>
                    <div class="movie-actions">
                        <button class="action-btn edit-movie" data-id="${movie.id}" title="Edit">✏️</button>
                        <button class="action-btn duplicate-movie" data-id="${movie.id}" title="Duplicate">📋</button>
                        <button class="action-btn delete-movie" data-id="${movie.id}" title="Delete">🗑️</button>
                    </div>
                </div>
            `;
        });

        html += `</div></div>`;
        return html;
    }

    function renderMoviesGrid(movies) {
        let html = '<div class="movies-grid">';

        movies.forEach(movie => {
            const statusClass = `status-${movie.status.toLowerCase()}`;

            html += `
                <div class="movie-card">
                    <div class="movie-card-poster">
                        🎬
                        <div class="movie-card-overlay">
                            <button class="btn btn-sm btn-primary edit-movie-btn" data-id="${movie.id}">✏️ Edit</button>
                            <button class="btn btn-sm btn-secondary duplicate-movie-btn" data-id="${movie.id}">📋 Dup</button>
                        </div>
                    </div>
                    <div class="movie-card-content">
                        <div class="movie-card-title">${movie.name}</div>
                        <div class="movie-card-meta">${movie.language} • ${movie.runtime}m</div>
                        <div class="movie-card-formats">
                            ${(movie.formats || []).map(f => `<span class="movie-card-format">${f}</span>`).join('')}
                        </div>
                        <div class="movie-card-footer">
                            <div class="movie-card-stat">
                                <div class="movie-card-stat-value">${movie.minShows || 1}</div>
                                <div class="movie-card-stat-label">Min Shows</div>
                            </div>
                            <div class="movie-card-stat">
                                <div class="movie-card-stat-value">${movie.maxShows || 5}</div>
                                <div class="movie-card-stat-label">Max Shows</div>
                            </div>
                            <div class="movie-card-stat">
                                <div class="movie-card-stat-value">${movie.expectedOccupancy || 70}%</div>
                                <div class="movie-card-stat-label">Expected</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        return html;
    }

    function getFilteredMovies(movies) {
        return movies.filter(movie => {
            if (currentFilter.language && movie.language !== currentFilter.language) return false;
            if (currentFilter.format && !movie.formats.includes(currentFilter.format)) return false;
            if (currentFilter.priority && movie.priority !== currentFilter.priority) return false;
            if (currentFilter.status && movie.status !== currentFilter.status) return false;
            if (currentFilter.search) {
                const search = currentFilter.search.toLowerCase();
                if (!movie.name.toLowerCase().includes(search) &&
                    !movie.genre.toLowerCase().includes(search)) {
                    return false;
                }
            }
            return true;
        }).sort((a, b) => {
            const aVal = a[currentSort.key];
            const bVal = b[currentSort.key];
            if (aVal < bVal) return currentSort.order === 'asc' ? -1 : 1;
            if (aVal > bVal) return currentSort.order === 'asc' ? 1 : -1;
            return 0;
        });
    }

    function openAddMovieModal() {
        const modal = document.getElementById('movieModal');
        const body = document.getElementById('movieModalBody');
        const title = document.getElementById('movieModalTitle');

        title.textContent = 'Add New Movie';

        body.innerHTML = `
            <div class="movie-form">
                <div class="form-group">
                    <label class="form-label">Movie Name *</label>
                    <input type="text" class="form-control" id="movieName" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Runtime (minutes) *</label>
                    <input type="number" class="form-control" id="movieRuntime" min="1" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Language *</label>
                    <select class="form-control" id="movieLanguage" required>
                        <option value="">Select Language</option>
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Tamil">Tamil</option>
                        <option value="Telugu">Telugu</option>
                        <option value="Kannada">Kannada</option>
                        <option value="Malayalam">Malayalam</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Genre</label>
                    <input type="text" class="form-control" id="movieGenre" placeholder="e.g. Action, Drama">
                </div>
                <div class="form-group">
                    <label class="form-label">Certificate</label>
                    <select class="form-control" id="movieCertificate">
                        <option value="U">U</option>
                        <option value="UA">UA</option>
                        <option value="A">A</option>
                        <option value="S">S</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Formats *</label>
                    <div class="form-checkbox-group">
                        <div class="checkbox-item">
                            <input type="checkbox" id="format2d" value="2D" checked>
                            <label for="format2d">2D</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="format3d" value="3D">
                            <label for="format3d">3D</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="formatIMAX" value="IMAX">
                            <label for="formatIMAX">IMAX</label>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Priority *</label>
                    <select class="form-control" id="moviePriority" required>
                        <option value="">Select Priority</option>
                        <option value="High">High</option>
                        <option value="Medium" selected>Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Status *</label>
                    <select class="form-control" id="movieStatus" required>
                        <option value="Upcoming" selected>Upcoming</option>
                        <option value="Running">Running</option>
                        <option value="Hold">Hold</option>
                        <option value="Released">Released</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Minimum Shows</label>
                    <input type="number" class="form-control" id="movieMinShows" min="1" value="1">
                </div>
                <div class="form-group">
                    <label class="form-label">Maximum Shows</label>
                    <input type="number" class="form-control" id="movieMaxShows" min="1" value="5">
                </div>
                <div class="form-group">
                    <label class="form-label">Expected Occupancy (%)</label>
                    <input type="number" class="form-control" id="movieOccupancy" min="0" max="100" value="70">
                </div>
                <div class="form-group form-row full">
                    <label class="form-label">Preferred Screens</label>
                    <div class="form-checkbox-group">
                        ${Storage.getScreens().map(screen => `
                            <div class="checkbox-item">
                                <input type="checkbox" class="preferredScreen" value="${screen.id}">
                                <label>${screen.name}</label>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        Utils.openModal('movieModal');
    }

    function saveMovie() {
        const name = document.getElementById('movieName').value.trim();
        const runtime = parseInt(document.getElementById('movieRuntime').value);
        const language = document.getElementById('movieLanguage').value;
        const genre = document.getElementById('movieGenre').value.trim();
        const certificate = document.getElementById('movieCertificate').value;
        const priority = document.getElementById('moviePriority').value;
        const status = document.getElementById('movieStatus').value;
        const minShows = parseInt(document.getElementById('movieMinShows').value);
        const maxShows = parseInt(document.getElementById('movieMaxShows').value);
        const occupancy = parseInt(document.getElementById('movieOccupancy').value);

        if (!name || !runtime || !language || !priority || !status) {
            Utils.showToast('Please fill all required fields', 'error');
            return;
        }

        const formats = [];
        document.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
            if (cb.id.startsWith('format')) {
                formats.push(cb.value);
            }
        });

        if (formats.length === 0) {
            Utils.showToast('Select at least one format', 'error');
            return;
        }

        const preferredScreens = [];
        document.querySelectorAll('.preferredScreen:checked').forEach(cb => {
            preferredScreens.push(parseInt(cb.value));
        });

        const movie = {
            name,
            runtime,
            language,
            genre,
            certificate,
            formats,
            priority,
            status,
            minShows,
            maxShows,
            expectedOccupancy: occupancy,
            preferredScreens: preferredScreens.length > 0 ? preferredScreens : null,
        };

        Storage.addMovie(movie);
        Utils.showToast('Movie added successfully', 'success');
        Utils.closeModal('movieModal');
        renderMoviesSection();
    }

    function editMovie(movieId) {
        const movie = Storage.getMovieById(movieId);
        if (!movie) return;

        const modal = document.getElementById('movieModal');
        const body = document.getElementById('movieModalBody');
        const title = document.getElementById('movieModalTitle');

        title.textContent = 'Edit Movie';

        body.innerHTML = `
            <div class="movie-form">
                <input type="hidden" id="movieId" value="${movieId}">
                <div class="form-group">
                    <label class="form-label">Movie Name *</label>
                    <input type="text" class="form-control" id="movieName" value="${movie.name}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Runtime (minutes) *</label>
                    <input type="number" class="form-control" id="movieRuntime" value="${movie.runtime}" min="1" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Language *</label>
                    <select class="form-control" id="movieLanguage" required>
                        <option value="English" ${movie.language === 'English' ? 'selected' : ''}>English</option>
                        <option value="Hindi" ${movie.language === 'Hindi' ? 'selected' : ''}>Hindi</option>
                        <option value="Tamil" ${movie.language === 'Tamil' ? 'selected' : ''}>Tamil</option>
                        <option value="Telugu" ${movie.language === 'Telugu' ? 'selected' : ''}>Telugu</option>
                        <option value="Kannada" ${movie.language === 'Kannada' ? 'selected' : ''}>Kannada</option>
                        <option value="Malayalam" ${movie.language === 'Malayalam' ? 'selected' : ''}>Malayalam</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Genre</label>
                    <input type="text" class="form-control" id="movieGenre" value="${movie.genre || ''}" placeholder="e.g. Action, Drama">
                </div>
                <div class="form-group">
                    <label class="form-label">Certificate</label>
                    <select class="form-control" id="movieCertificate">
                        <option value="U" ${movie.certificate === 'U' ? 'selected' : ''}>U</option>
                        <option value="UA" ${movie.certificate === 'UA' ? 'selected' : ''}>UA</option>
                        <option value="A" ${movie.certificate === 'A' ? 'selected' : ''}>A</option>
                        <option value="S" ${movie.certificate === 'S' ? 'selected' : ''}>S</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Formats *</label>
                    <div class="form-checkbox-group">
                        <div class="checkbox-item">
                            <input type="checkbox" id="format2d" value="2D" ${movie.formats.includes('2D') ? 'checked' : ''}>
                            <label for="format2d">2D</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="format3d" value="3D" ${movie.formats.includes('3D') ? 'checked' : ''}>
                            <label for="format3d">3D</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="formatIMAX" value="IMAX" ${movie.formats.includes('IMAX') ? 'checked' : ''}>
                            <label for="formatIMAX">IMAX</label>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Priority *</label>
                    <select class="form-control" id="moviePriority" required>
                        <option value="High" ${movie.priority === 'High' ? 'selected' : ''}>High</option>
                        <option value="Medium" ${movie.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                        <option value="Low" ${movie.priority === 'Low' ? 'selected' : ''}>Low</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Status *</label>
                    <select class="form-control" id="movieStatus" required>
                        <option value="Upcoming" ${movie.status === 'Upcoming' ? 'selected' : ''}>Upcoming</option>
                        <option value="Running" ${movie.status === 'Running' ? 'selected' : ''}>Running</option>
                        <option value="Hold" ${movie.status === 'Hold' ? 'selected' : ''}>Hold</option>
                        <option value="Released" ${movie.status === 'Released' ? 'selected' : ''}>Released</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Minimum Shows</label>
                    <input type="number" class="form-control" id="movieMinShows" value="${movie.minShows || 1}" min="1">
                </div>
                <div class="form-group">
                    <label class="form-label">Maximum Shows</label>
                    <input type="number" class="form-control" id="movieMaxShows" value="${movie.maxShows || 5}" min="1">
                </div>
                <div class="form-group">
                    <label class="form-label">Expected Occupancy (%)</label>
                    <input type="number" class="form-control" id="movieOccupancy" value="${movie.expectedOccupancy || 70}" min="0" max="100">
                </div>
            </div>
        `;

        document.getElementById('saveMovieBtn').textContent = 'Update Movie';
        document.getElementById('saveMovieBtn').onclick = updateMovie;
        Utils.openModal('movieModal');
    }

    function updateMovie() {
        const movieId = parseInt(document.getElementById('movieId').value);
        const name = document.getElementById('movieName').value.trim();
        const runtime = parseInt(document.getElementById('movieRuntime').value);
        const language = document.getElementById('movieLanguage').value;
        const genre = document.getElementById('movieGenre').value.trim();
        const certificate = document.getElementById('movieCertificate').value;
        const priority = document.getElementById('moviePriority').value;
        const status = document.getElementById('movieStatus').value;
        const minShows = parseInt(document.getElementById('movieMinShows').value);
        const maxShows = parseInt(document.getElementById('movieMaxShows').value);
        const occupancy = parseInt(document.getElementById('movieOccupancy').value);

        if (!name || !runtime || !language || !priority || !status) {
            Utils.showToast('Please fill all required fields', 'error');
            return;
        }

        const formats = [];
        document.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
            if (cb.id.startsWith('format')) {
                formats.push(cb.value);
            }
        });

        if (formats.length === 0) {
            Utils.showToast('Select at least one format', 'error');
            return;
        }

        Storage.updateMovie(movieId, {
            name,
            runtime,
            language,
            genre,
            certificate,
            formats,
            priority,
            status,
            minShows,
            maxShows,
            expectedOccupancy: occupancy,
        });

        Utils.showToast('Movie updated successfully', 'success');
        Utils.closeModal('movieModal');
        renderMoviesSection();
    }

    function duplicateMovie(movieId) {
        const movie = Storage.getMovieById(movieId);
        if (!movie) return;

        const duplicate = { ...movie };
        delete duplicate.id;
        delete duplicate.createdAt;

        Storage.addMovie(duplicate);
        Utils.showToast('Movie duplicated successfully', 'success');
        renderMoviesSection();
    }

    function deleteMovie(movieId) {
        if (confirm('Are you sure you want to delete this movie? Shows using this movie will not be deleted.')) {
            Storage.deleteMovie(movieId);
            Utils.showToast('Movie deleted successfully', 'success');
            renderMoviesSection();
        }
    }

    function attachMovieEventListeners() {
        document.getElementById('addMovieBtn').addEventListener('click', openAddMovieModal);
        document.getElementById('saveMovieBtn').addEventListener('click', saveMovie);
        document.getElementById('cancelMovieBtn').addEventListener('click', () => {
            Utils.closeModal('movieModal');
            document.getElementById('saveMovieBtn').textContent = 'Save Movie';
            document.getElementById('saveMovieBtn').onclick = saveMovie;
        });

        document.getElementById('closeMovieModal').addEventListener('click', () => {
            Utils.closeModal('movieModal');
        });

        document.querySelectorAll('.edit-movie, .edit-movie-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                editMovie(parseInt(btn.dataset.id));
            });
        });

        document.querySelectorAll('.duplicate-movie, .duplicate-movie-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                duplicateMovie(parseInt(btn.dataset.id));
            });
        });

        document.querySelectorAll('.delete-movie').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteMovie(parseInt(btn.dataset.id));
            });
        });

        document.querySelectorAll('.sort-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sortKey = btn.dataset.sort;
                if (currentSort.key === sortKey) {
                    currentSort.order = currentSort.order === 'asc' ? 'desc' : 'asc';
                } else {
                    currentSort.key = sortKey;
                    currentSort.order = 'asc';
                }
                renderMoviesSection();
            });
        });

        document.querySelectorAll('.view-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.view-toggle').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentView = btn.dataset.view;
                renderMoviesSection();
            });
        });

        document.getElementById('movieSearch').addEventListener('input', (e) => {
            currentFilter.search = e.target.value;
            renderMoviesSection();
        });

        document.getElementById('filterLanguage').addEventListener('change', (e) => {
            currentFilter.language = e.target.value || null;
            renderMoviesSection();
        });

        document.getElementById('filterFormat').addEventListener('change', (e) => {
            currentFilter.format = e.target.value || null;
            renderMoviesSection();
        });

        document.getElementById('filterPriority').addEventListener('change', (e) => {
            currentFilter.priority = e.target.value || null;
            renderMoviesSection();
        });

        document.getElementById('filterStatus').addEventListener('change', (e) => {
            currentFilter.status = e.target.value || null;
            renderMoviesSection();
        });

        document.querySelector('.filter-reset').addEventListener('click', () => {
            currentFilter = { language: null, format: null, priority: null, status: null, search: '' };
            currentSort = { key: 'name', order: 'asc' };
            renderMoviesSection();
        });
    }

    return {
        renderMoviesSection,
    };
})();
