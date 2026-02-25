/* =====================================================
   APLICACIÓN DE COMPARACIÓN DE CARRERAS
===================================================== */

class CareerComparison {
    constructor() {
        this.careers = [];
        this.allOptions = []; // Almacena todas las opciones
        
        this.initElements();
        this.attachEventListeners();
        this.loadData();
    }

    /**
     * Inicializa referencias a elementos del DOM
     */
    initElements() {
        this.career1Select = document.getElementById('career1Select');
        this.career2Select = document.getElementById('career2Select');
        this.career3Select = document.getElementById('career3Select');
        
        this.searchCareer1 = document.getElementById('searchCareer1');
        this.searchCareer2 = document.getElementById('searchCareer2');
        this.searchCareer3 = document.getElementById('searchCareer3');
        
        this.compareBtn = document.getElementById('compareBtn');
        
        this.comparisonContainer = document.getElementById('comparisonContainer');
        this.comparisonTableContent = document.getElementById('comparisonTableContent');
        this.initialMessage = document.getElementById('initialMessage');
    }

    /**
     * Adjunta event listeners
     */
    attachEventListeners() {
        this.compareBtn.addEventListener('click', () => this.compareSelectedCareers());
        
        // Event listeners para búsqueda
        this.searchCareer1.addEventListener('input', (e) => this.filterSelectOptions(e.target.value, this.career1Select, 0));
        this.searchCareer2.addEventListener('input', (e) => this.filterSelectOptions(e.target.value, this.career2Select, 1));
        this.searchCareer3.addEventListener('input', (e) => this.filterSelectOptions(e.target.value, this.career3Select, 2));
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
            this.populateSelects();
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
     * Llena los selectores con las carreras
     */
    populateSelects() {
        const careerOptions = this.careers.map(career => 
            `${career['Carrera']} - ${career['Universidad']}`
        );
        
        // Elimina duplicados
        this.allOptions = [...new Set(careerOptions)];
        
        [this.career1Select, this.career2Select, this.career3Select].forEach(select => {
            this.allOptions.forEach((option, index) => {
                const opt = document.createElement('option');
                opt.value = index;
                opt.textContent = option;
                select.appendChild(opt);
            });
        });
    }

    /**
     * Filtra las opciones de un select basado en el texto de búsqueda
     */
    filterSelectOptions(searchText, selectElement, selectIndex) {
        const searchLower = searchText.toLowerCase();
        const options = selectElement.querySelectorAll('option');
        
        options.forEach((option, index) => {
            if (index === 0) {
                // Siempre mostrar la opción vacía
                option.style.display = '';
                return;
            }
            
            const optionText = option.textContent.toLowerCase();
            const optionValue = parseInt(option.value);
            
            // Mostrar si coincide con la búsqueda o si el valor corresponde a una opción original
            if (!searchText || optionText.includes(searchLower)) {
                option.style.display = '';
            } else {
                option.style.display = 'none';
            }
        });
    }

    /**
     * Compara las carreras seleccionadas
     */
    compareSelectedCareers() {
        const indices = [
            parseInt(this.career1Select.value),
            parseInt(this.career2Select.value),
            parseInt(this.career3Select.value)
        ].filter(i => !isNaN(i) && i >= 0 && i < this.careers.length);

        if (indices.length < 2) {
            alert('Por favor selecciona al menos 2 carreras para comparar');
            return;
        }

        const selectedCareers = indices.map(i => this.careers[i]);
        this.displayComparisonTable(selectedCareers);
    }

    /**
     * Muestra la tabla de comparación
     */
    displayComparisonTable(selectedCareers) {
        this.initialMessage.classList.add('hidden');
        this.comparisonContainer.classList.remove('hidden');

        let html = `
            <table class="comparison-table">
                <thead>
                    <tr>
                        <th>Aspecto</th>
                        ${selectedCareers.map(c => `
                            <th>${this.escapeHTML(c['Carrera'])}<br><small>${this.escapeHTML(c['Universidad'])}</small></th>
                        `).join('')}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Universidad</strong></td>
                        ${selectedCareers.map(c => `
                            <td>${this.escapeHTML(c['Universidad'])}</td>
                        `).join('')}
                    </tr>
                    <tr>
                        <td><strong>Tipo</strong></td>
                        ${selectedCareers.map(c => `
                            <td>${this.escapeHTML(c['Tipo'])}</td>
                        `).join('')}
                    </tr>
                    <tr>
                        <td><strong>Facultad/Escuela</strong></td>
                        ${selectedCareers.map(c => `
                            <td>${this.escapeHTML(c['Facultad/Escuela'])}</td>
                        `).join('')}
                    </tr>
                    <tr>
                        <td><strong>Categoria</strong></td>
                        ${selectedCareers.map(c => `
                            <td>${this.escapeHTML(c['Categoria'])}</td>
                        `).join('')}
                    </tr>
                    <tr>
                        <td><strong>Plan de Estudios</strong></td>
                        ${selectedCareers.map(c => `
                            <td>${this.escapeHTML(c['Plan de estudios'])}</td>
                        `).join('')}
                    </tr>
                    <tr>
                        <td><strong>Enlace Oficial</strong></td>
                        ${selectedCareers.map(c => `
                            <td>
                                ${c['Enlace oficial'] ? `
                                    <a href="${this.escapeHTML(c['Enlace oficial'])}" 
                                       target="_blank" 
                                       rel="noopener noreferrer"
                                       class="btn btn--primary">
                                        Visitar
                                    </a>
                                ` : 'No disponible'}
                            </td>
                        `).join('')}
                    </tr>
                </tbody>
            </table>
        `;

        this.comparisonTableContent.innerHTML = html;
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

let careerComparison;

document.addEventListener('DOMContentLoaded', () => {
    careerComparison = new CareerComparison();
});
