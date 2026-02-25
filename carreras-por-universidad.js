/* =====================================================
   APLICACIÓN DE CARRERAS POR UNIVERSIDAD
===================================================== */

class CareersByUniversity {
    constructor() {
        this.careers = [];
        
        this.initElements();
        this.attachEventListeners();
        this.loadData();
    }

    /**
     * Inicializa referencias a elementos del DOM
     */
    initElements() {
        this.universitySelect = document.getElementById('universitySelect');
        this.viewButton = document.getElementById('viewButton');
        
        this.resultsSection = document.getElementById('resultsSection');
        this.categoriesContainer = document.getElementById('categoriesContainer');
        this.careerCount = document.getElementById('careerCount');
        this.universityName = document.getElementById('universityName');
        this.initialMessage = document.getElementById('initialMessage');
    }

    /**
     * Adjunta event listeners
     */
    attachEventListeners() {
        this.viewButton.addEventListener('click', () => this.displayUniversityCareers());
        this.universitySelect.addEventListener('change', () => {
            // Limpiar resultados cuando se cambia la universidad
            if (!this.universitySelect.value) {
                this.resultsSection.classList.add('hidden');
                this.initialMessage.classList.remove('hidden');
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
        } catch (error) {
            console.error('Error al cargar datos:', error);
            this.showError('No se pudieron cargar los datos. Por favor, recargue la página.');
        }
    }

    /**
     * Parsea el contenido CSV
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
    }

    /**
     * Muestra las carreras de la universidad seleccionada
     */
    displayUniversityCareers() {
        const selectedUniversity = this.universitySelect.value;

        if (!selectedUniversity) {
            alert('Por favor selecciona una universidad');
            return;
        }

        const universityCareers = this.careers.filter(c => c['Universidad'] === selectedUniversity);

        if (universityCareers.length === 0) {
            alert('No se encontraron carreras para esta universidad');
            return;
        }

        this.renderUniversityCareers(selectedUniversity, universityCareers);
    }

    /**
     * Renderiza las carreras de una universidad agrupadas por categoría
     */
    renderUniversityCareers(university, careers) {
        this.initialMessage.classList.add('hidden');
        this.resultsSection.classList.remove('hidden');

        this.universityName.textContent = university;
        this.careerCount.textContent = careers.length;

        // Agrupa carreras por categoría
        const categoriesByName = {};
        careers.forEach(career => {
            const category = career['Categoria'];
            if (!categoriesByName[category]) {
                categoriesByName[category] = [];
            }
            categoriesByName[category].push(career);
        });

        // Limpia el contenedor
        this.categoriesContainer.innerHTML = '';

        // Renderiza cada categoría
        Object.entries(categoriesByName).forEach(([category, careerList]) => {
            const categorySection = this.createCategoryTable(category, careerList);
            this.categoriesContainer.appendChild(categorySection);
        });
    }

    /**
     * Crea una tabla de categoría con sus carreras
     */
    createCategoryTable(category, careers) {
        const section = document.createElement('div');
        section.className = 'category-section';
        
        let html = `
            <h3 class="category-section__title">${this.escapeHTML(category)}</h3>
            <div class="table-wrapper">
                <table class="university-careers-table">
                    <thead>
                        <tr>
                            <th>Carrera</th>
                            <th>Tipo</th>
                            <th>Facultad/Escuela</th>
                            <th>Plan de Estudios</th>
                            <th>Enlace</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        careers.forEach(career => {
            const typeClass = career['Tipo'] === 'Pública' ? 'publica' : 'privada';
            const typeLabel = career['Tipo'];
            
            html += `
                <tr>
                    <td class="table-cell-title">${this.escapeHTML(career['Carrera'])}</td>
                    <td>
                        <span class="type-badge type-badge--${typeClass}">${typeLabel}</span>
                    </td>
                    <td>${this.escapeHTML(career['Facultad/Escuela'])}</td>
                    <td class="table-cell-description">${this.escapeHTML(career['Plan de estudios'])}</td>
                    <td class="table-cell-link">
                        ${career['Enlace oficial'] ? `
                            <a href="${this.escapeHTML(career['Enlace oficial'])}" 
                               target="_blank" 
                               rel="noopener noreferrer"
                               class="btn btn--small">
                                Visitar
                            </a>
                        ` : '<span class="text-muted">N/A</span>'}
                    </td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        section.innerHTML = html;
        return section;
    }

    /**
     * Escapa caracteres HTML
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
        this.initialMessage.innerHTML = `
            <div class="empty-state__icon">??</div>
            <h3 class="empty-state__title">Error</h3>
            <p class="empty-state__text">${this.escapeHTML(message)}</p>
        `;
    }
}

/* =====================================================
   INICIALIZACIÓN DE LA APLICACIÓN
===================================================== */

let careersByUniversity;

document.addEventListener('DOMContentLoaded', () => {
    careersByUniversity = new CareersByUniversity();
});
