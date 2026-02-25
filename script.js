/* =====================================================
   APLICACIÓN DE EXPLORADOR DE CARRERAS UNIVERSITARIAS
===================================================== */

class CareerExplorer {
    constructor() {
        this.careers = [];
        this.filteredCareers = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.categories = [];
        
        this.initElements();
        this.attachEventListeners();
        this.loadData();
    }

    /**
     * Inicializa referencias a elementos del DOM
     */
    initElements() {
        // Inputs de búsqueda y filtrado
        this.searchInput = document.getElementById('searchInput');
        this.universityFilter = document.getElementById('universityFilter');
        this.categoryFilter = document.getElementById('categoryFilter');
        this.typeFilter = document.getElementById('typeFilter');
        this.clearFiltersBtn = document.getElementById('clearFilters');
        this.itemsPerPageSelect = document.getElementById('itemsPerPage');
        
        // Contenedores de resultados
        this.resultsContainer = document.getElementById('resultsContainer');
        this.resultsCount = document.getElementById('resultsCount');
        this.paginationContainer = document.getElementById('paginationContainer');
        this.prevPageBtn = document.getElementById('prevPage');
        this.nextPageBtn = document.getElementById('nextPage');
        this.pageInfo = document.getElementById('pageInfo');
        
        // Modal
        this.detailsModal = document.getElementById('detailsModal');
        this.closeModalBtn = document.getElementById('closeModal');
        this.modalBody = document.getElementById('modalBody');
        
        // Loading spinner
        this.loadingSpinner = document.getElementById('loadingSpinner');
    }

    /**
     * Adjunta event listeners a los elementos
     */
    attachEventListeners() {
        this.searchInput.addEventListener('input', () => this.applyFilters());
        this.universityFilter.addEventListener('change', () => this.applyFilters());
        this.categoryFilter.addEventListener('change', () => this.applyFilters());
        this.typeFilter.addEventListener('change', () => this.applyFilters());
        this.clearFiltersBtn.addEventListener('click', () => this.clearAllFilters());
        this.itemsPerPageSelect.addEventListener('change', (e) => {
            this.itemsPerPage = parseInt(e.target.value);
            this.currentPage = 1;
            this.displayResults();
        });
        
        this.prevPageBtn.addEventListener('click', () => this.previousPage());
        this.nextPageBtn.addEventListener('click', () => this.nextPage());
        
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.detailsModal.addEventListener('click', (e) => {
            if (e.target === this.detailsModal) {
                this.closeModal();
            }
        });
    }

    /**
     * Carga los datos del archivo CSV
     */
    async loadData() {
        try {
            const response = await fetch('data/Carreras.csv');
            if (!response.ok) throw new Error('No se pudo cargar el archivo CSV');
            
            const csvText = await response.text();
            this.parseCSV(csvText);
            this.populateCategoryFilter();
            this.displayResults();
        } catch (error) {
            console.error('Error al cargar datos:', error);
            this.showError('No se pudieron cargar los datos. Por favor, recargue la página.');
        }
    }

    /**
     * Parsea el contenido CSV y lo convierte en objetos JavaScript
     */
    parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        const headers = lines[0].split(';');
        
        this.careers = lines.slice(1).map(line => {
            const values = line.split(';');
            const career = {};
            headers.forEach((header, index) => {
                career[header.trim()] = values[index]?.trim() || '';
            });
            return career;
        });
        
        // Extrae categorías únicas
        this.categories = [...new Set(this.careers.map(c => c['Categoria']))].sort();
        this.filteredCareers = [...this.careers];
    }

    /**
     * Llena el select de categorías
     */
    populateCategoryFilter() {
        this.categories.forEach(category => {
            if (category) {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                this.categoryFilter.appendChild(option);
            }
        });
    }

    /**
     * Aplica los filtros activos
     */
    applyFilters() {
        const searchTerm = this.searchInput.value.toLowerCase();
        const selectedUniversity = this.universityFilter.value;
        const selectedCategory = this.categoryFilter.value;
        const selectedType = this.typeFilter.value;
        
        this.filteredCareers = this.careers.filter(career => {
            // Filtro de búsqueda de texto
            const matchesSearch = !searchTerm || 
                career['Carrera'].toLowerCase().includes(searchTerm) ||
                career['Facultad/Escuela'].toLowerCase().includes(searchTerm) ||
                career['Plan de estudios'].toLowerCase().includes(searchTerm) ||
                career['Categoria'].toLowerCase().includes(searchTerm);
            
            // Filtro de universidad
            const matchesUniversity = !selectedUniversity || career['Universidad'] === selectedUniversity;
            
            // Filtro de categoría
            const matchesCategory = !selectedCategory || career['Categoria'] === selectedCategory;
            
            // Filtro de tipo
            const matchesType = !selectedType || career['Tipo'] === selectedType;
            
            return matchesSearch && matchesUniversity && matchesCategory && matchesType;
        });
        
        this.currentPage = 1;
        this.displayResults();
    }

    /**
     * Muestra los resultados actuales
     */
    displayResults() {
        this.updateResultsCount();
        this.renderCurrentPage();
        this.updatePaginationControls();
    }

    /**
     * Actualiza el contador de resultados
     */
    updateResultsCount() {
        this.resultsCount.textContent = this.filteredCareers.length;
    }

    /**
     * Renderiza la página actual de resultados
     */
    renderCurrentPage() {
        this.resultsContainer.innerHTML = '';
        
        if (this.filteredCareers.length === 0) {
            this.resultsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state__icon">??</div>
                    <h3 class="empty-state__title">No se encontraron carreras</h3>
                    <p class="empty-state__text">Intenta ajustar los filtros o la b&uacute;squeda</p>
                </div>
            `;
            return;
        }
        
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const currentCareers = this.filteredCareers.slice(startIndex, endIndex);
        
        currentCareers.forEach((career, index) => {
            const card = this.createCareerCard(career, startIndex + index);
            this.resultsContainer.appendChild(card);
        });
    }

    /**
     * Crea una tarjeta de carrera
     */
    createCareerCard(career, index) {
        const div = document.createElement('div');
        div.className = 'career-card';
        div.setAttribute('data-index', index);
        
        const typeClass = career['Tipo'] === 'Pública' ? 'publica' : 'privada';
        const typeLabel = career['Tipo'];
        
        div.innerHTML = `
            <div class="career-card__header">
                <span class="career-card__university">${this.escapeHTML(career['Universidad'])}</span>
                <h3 class="career-card__title">${this.escapeHTML(career['Carrera'])}</h3>
                <span class="career-card__type career-card__type--${typeClass}">${typeLabel}</span>
            </div>
            
            <div class="career-card__body">
                <div class="career-card__info">
                    <div class="career-card__info-item">
                        <span class="career-card__info-label">Facultad/Escuela</span>
                        <span class="career-card__info-value">${this.escapeHTML(career['Facultad/Escuela'])}</span>
                    </div>
                    <div class="career-card__info-item">
                        <span class="career-card__info-label">Categor&iacute;a</span>
                        <span class="career-card__info-value">${this.escapeHTML(career['Categoria'])}</span>
                    </div>
                </div>
                
                <div class="career-card__description">
                    ${this.escapeHTML(career['Plan de estudios'])}
                </div>
            </div>
            
            <div class="career-card__footer">
                <div class="career-card__buttons">
                    <button class="btn btn--primary" onclick="careerExplorer.showDetails(${index})">
                        Ver Detalles
                    </button>
                    ${career['Enlace oficial'] ? `
                        <a href="${this.escapeHTML(career['Enlace oficial'])}" target="_blank" rel="noopener noreferrer" class="career-card__link">
                            Ir al Sitio Oficial...
                        </a>
                    ` : ''}
                </div>
            </div>
        `;
        
        return div;
    }

    /**
     * Muestra los detalles de una carrera en el modal
     */
    showDetails(index) {
        const career = this.filteredCareers[index];
        
        let html = `
            <h2 class="modal__title">${this.escapeHTML(career['Carrera'])}</h2>
            
            <div class="modal__section">
                <h3 class="modal__section-title">Información General</h3>
                <p><strong>Universidad:</strong> ${this.escapeHTML(career['Universidad'])}</p>
                <p><strong>Tipo:</strong> ${this.escapeHTML(career['Tipo'])}</p>
                <p><strong>Facultad/Escuela:</strong> ${this.escapeHTML(career['Facultad/Escuela'])}</p>
                <p><strong>Categoría:</strong> ${this.escapeHTML(career['Categoria'])}</p>
            </div>
            
            <div class="modal__section">
                <h3 class="modal__section-title">Plan de Estudios</h3>
                <p>${this.escapeHTML(career['Plan de estudios'])}</p>
            </div>
        `;
        
        if (career['Enlace oficial']) {
            html += `
                <div class="modal__section">
                    <h3 class="modal__section-title">Enlaces Útiles</h3>
                    <p>
                        <a href="${this.escapeHTML(career['Enlace oficial'])}" 
                           target="_blank" 
                           rel="noopener noreferrer"
                           class="btn btn--primary">
                            Visitar Sitio Oficial ?
                        </a>
                    </p>
                </div>
            `;
        }
        
        this.modalBody.innerHTML = html;
        this.detailsModal.classList.add('modal--open');
        this.detailsModal.setAttribute('aria-hidden', 'false');
    }

    /**
     * Cierra el modal
     */
    closeModal() {
        this.detailsModal.classList.remove('modal--open');
        this.detailsModal.setAttribute('aria-hidden', 'true');
    }

    /**
     * Actualiza los controles de paginación
     */
    updatePaginationControls() {
        const totalPages = Math.ceil(this.filteredCareers.length / this.itemsPerPage);
        
        this.prevPageBtn.disabled = this.currentPage === 1;
        this.nextPageBtn.disabled = this.currentPage === totalPages || totalPages === 0;
        
        this.pageInfo.textContent = `Pagina ${this.currentPage} de ${totalPages}`;
    }

    /**
     * Va a la página anterior
     */
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.displayResults();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    /**
     * Va a la página siguiente
     */
    nextPage() {
        const totalPages = Math.ceil(this.filteredCareers.length / this.itemsPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.displayResults();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    /**
     * Limpia todos los filtros
     */
    clearAllFilters() {
        this.searchInput.value = '';
        this.universityFilter.value = '';
        this.categoryFilter.value = '';
        this.typeFilter.value = '';
        this.currentPage = 1;
        this.applyFilters();
    }

    /**
     * Escapa caracteres HTML para prevenir XSS
     */
    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Muestra un mensaje de error
     */
    showError(message) {
        this.resultsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state__icon">??</div>
                <h3 class="empty-state__title">Error</h3>
                <p class="empty-state__text">${this.escapeHTML(message)}</p>
            </div>
        `;
    }
}

/* =====================================================
   INICIALIZACIÓN DE LA APLICACIÓN
===================================================== */

let careerExplorer;

document.addEventListener('DOMContentLoaded', () => {
    careerExplorer = new CareerExplorer();
});
