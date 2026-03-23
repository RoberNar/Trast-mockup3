/**
 * eSTadía Digital - JavaScript
 * TRAST Logistics Spa - Marzo 2026
 */

// ============================================
// Data Mock (Basado en documentos reales)
// ============================================
let services = [
    {
        id: "SRV-001",
        order: "0040560678",
        booking: "SNG0500082",
        plant: "Planta Rosario",
        container: "MSKU1234567",
        driver: "Juan Pérez",
        patent: "ABCD-12",
        status: "active",
        citationTime: "06:00",
        entryTime: null,
        exitTime: null,
        stayHours: 0,
        freeHours: 7,
        billableHours: 0,
        validated: false,
        temperature: "-20°C",
        ventilation: "0%",
        client: "Laive S.A.",
        naviera: "CMA CGM",
        nave: "SANTOS EXPRESS"
    },
    {
        id: "SRV-002",
        order: "0040560679",
        booking: "SNG0500083",
        plant: "El Milagro",
        container: "TGHU9876543",
        driver: "Carlos Ruiz",
        patent: "XYZT-99",
        status: "completed",
        citationTime: "13:00",
        entryTime: "12:55",
        exitTime: "20:30",
        stayHours: 7.58,
        freeHours: 7,
        billableHours: 0.58,
        validated: false,
        temperature: "-18°C",
        ventilation: "0%",
        client: "Agrosuper",
        naviera: "MSC",
        nave: "EXPRESS"
    },
    {
        id: "SRV-003",
        order: "0040560680",
        booking: "SNG0500084",
        plant: "San Vicente",
        container: "CMAU5555555",
        driver: "Luis Gomez",
        patent: "LMNO-45",
        status: "pending",
        citationTime: "18:00",
        entryTime: null,
        exitTime: null,
        stayHours: 0,
        freeHours: 6,
        billableHours: 0,
        validated: false,
        temperature: "-22°C",
        ventilation: "0%",
        client: "Exportaciones",
        naviera: "Hapag-Lloyd",
        nave: "CARGO"
    },
    {
        id: "SRV-004",
        order: "0040560681",
        booking: "SNG0500085",
        plant: "Lo Miranda",
        container: "SEGU8888888",
        driver: "Mario Silva",
        patent: "PQRS-78",
        status: "completed",
        citationTime: "08:00",
        entryTime: "07:45",
        exitTime: "16:20",
        stayHours: 8.58,
        freeHours: 7,
        billableHours: 1.58,
        validated: true,
        temperature: "-20°C",
        ventilation: "0%",
        client: "Agrosuper",
        naviera: "CMA CGM",
        nave: "SANTOS"
    }
];

let currentServiceId = null;
let currentRole = null;
let activityStats = {
    ingresos: 0,
    salidas: 0,
    enPlanta: 0,
    completados: 0
};

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    updateDate();
    updateAppTime();
    setInterval(updateAppTime, 60000);
});

function updateDate() {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    const today = new Date();
    document.getElementById('current-date').textContent = today.toLocaleDateString('es-ES', options);
}

function updateAppTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('app-time').textContent = `${hours}:${minutes}`;
}

// ============================================
// Authentication
// ============================================
function login(role) {
    currentRole = role;
    
    // Update sidebar
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if(item.dataset.view === role) {
            item.classList.add('active');
        }
    });
    
    // Update user info
    const roleNames = {
        'transportista': 'Transportista',
        'conductor': 'Conductor',
        'planta': 'Planta Agrosuper',
        'agrosuper': 'Exportaciones AS'
    };
    
    document.getElementById('sidebar-user-name').textContent = `Usuario ${roleNames[role]}`;
    document.getElementById('sidebar-user-role').textContent = roleNames[role];
    
    // Switch view
    switchView(role);
    
    // Load role-specific data
    if(role === 'transportista') {
        renderServices();
        updateKPIs();
    } else if(role === 'conductor') {
        loadDriverView(services[0]);
    } else if(role === 'planta') {
        renderPlantList();
        updateActivityStats();
    } else if(role === 'agrosuper') {
        renderAgrosuperTable();
    }
    
    showToast(`Bienvenido al módulo ${roleNames[role]}`, 'success');
}

function logout() {
    currentRole = null;
    document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
    document.getElementById('view-login').classList.add('active');
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    showToast('Sesión cerrada exitosamente', 'success');
}

// ============================================
// Navigation
// ============================================
function switchView(viewName) {
    document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    
    // Update sidebar
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if(item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const titles = {
        'transportista': 'Gestión de Servicios',
        'conductor': 'App Conductor',
        'planta': 'Control de Planta',
        'agrosuper': 'Panel Exportaciones'
    };
    
    document.getElementById('page-title').textContent = titles[viewName] || 'eSTadía Digital';
    
    // Close sidebar on mobile
    if(window.innerWidth <= 1024) {
        document.getElementById('sidebar').classList.remove('active');
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

function showInfo() {
    document.getElementById('info-modal').classList.add('show');
}

function closeModal() {
    document.getElementById('info-modal').classList.remove('show');
}

// ============================================
// Transportista Module
// ============================================
function renderServices() {
    const container = document.getElementById('services-list');
    container.innerHTML = '';
    
    let activeCount = 0;
    let completedCount = 0;
    let pendingCount = 0;
    
    services.forEach(srv => {
        if(srv.status === 'active') activeCount++;
        if(srv.status === 'completed') completedCount++;
        if(srv.status === 'pending') pendingCount++;
        
        const card = document.createElement('div');
        card.className = `service-card status-${srv.status}`;
        card.innerHTML = `
            <div class="service-header">
                <span class="service-id">${srv.id}</span>
                <span class="service-status ${srv.status}">${srv.status}</span>
            </div>
            <div class="service-info">
                <div class="service-info-item">
                    <span class="service-info-label">Orden Compra</span>
                    <span class="service-info-value">${srv.order}</span>
                </div>
                <div class="service-info-item">
                    <span class="service-info-label">Booking</span>
                    <span class="service-info-value">${srv.booking}</span>
                </div>
                <div class="service-info-item">
                    <span class="service-info-label">Planta</span>
                    <span class="service-info-value">${srv.plant}</span>
                </div>
                <div class="service-info-item">
                    <span class="service-info-label">Contenedor</span>
                    <span class="service-info-value">${srv.container}</span>
                </div>
                <div class="service-info-item">
                    <span class="service-info-label">Conductor</span>
                    <span class="service-info-value">${srv.driver}</span>
                </div>
                <div class="service-info-item">
                    <span class="service-info-label">Patente</span>
                    <span class="service-info-value">${srv.patent}</span>
                </div>
            </div>
            <div class="service-actions">
                <button class="btn btn-outline btn-sm" onclick="viewServiceDetail('${srv.id}')">
                    <i class="fas fa-eye"></i> Ver ST
                </button>
                ${srv.status === 'active' ? `
                    <button class="btn btn-primary btn-sm" onclick="simulatePlantEntry('${srv.id}')">
                        <i class="fas fa-play"></i> Simular Entrada
                    </button>
                ` : ''}
                ${srv.status === 'pending' ? `
                    <button class="btn btn-success btn-sm" onclick="startService('${srv.id}')">
                        <i class="fas fa-play"></i> Iniciar
                    </button>
                ` : ''}
            </div>
        `;
        container.appendChild(card);
    });
    
    // Update KPIs
    document.getElementById('kpi-active-services').textContent = activeCount;
    document.getElementById('activity-en-planta').textContent = activeCount;
    document.getElementById('activity-completados').textContent = completedCount;
}

function updateKPIs() {
    const totalServices = services.length;
    const completedServices = services.filter(s => s.status === 'completed').length;
    const validatedServices = services.filter(s => s.validated).length;
    
    const docCompleteRate = totalServices > 0 ? Math.round((completedServices / totalServices) * 100) : 0;
    const rejectedRate = totalServices > 0 ? Math.round(((totalServices - validatedServices) / totalServices) * 100) : 0;
    
    document.getElementById('kpi-doc-complete').textContent = `${docCompleteRate}%`;
    document.getElementById('kpi-rejected').textContent = `${rejectedRate}%`;
}

function viewServiceDetail(id) {
    currentServiceId = id;
    const srv = services.find(s => s.id === id);
    loadDriverView(srv);
    switchView('conductor');
}

function createNewService() {
    showToast('Función en desarrollo - Próximamente', 'warning');
}

function refreshServices() {
    renderServices();
    showToast('Servicios actualizados', 'success');
}

function startService(id) {
    const srv = services.find(s => s.id === id);
    srv.status = 'active';
    renderServices();
    updateKPIs();
    showToast(`Servicio ${id} iniciado`, 'success');
}

function simulatePlantEntry(id) {
    const srv = services.find(s => s.id === id);
    srv.entryTime = "06:15";
    srv.status = "active";
    activityStats.ingresos++;
    activityStats.enPlanta++;
    renderServices();
    updateActivityStats();
    showToast('Simulación: Camión ingresó a planta', 'success');
}

// ============================================
// Conductor Module
// ============================================
function loadDriverView(srv) {
    currentServiceId = srv.id;
    
    document.getElementById('mobile-service-id').textContent = srv.id;
    document.getElementById('mobile-plant').textContent = srv.plant;
    document.getElementById('mobile-time').textContent = srv.citationTime;
    document.getElementById('mobile-container').textContent = srv.container;
    document.getElementById('mobile-booking').textContent = srv.booking;
    document.getElementById('mobile-patent').textContent = srv.patent;
    document.getElementById('mobile-temp').textContent = srv.temperature;
    document.getElementById('mobile-vent').textContent = srv.ventilation;
    
    const statusBadge = document.getElementById('mobile-status');
    const btnLlegada = document.getElementById('btn-llegada');
    const btnSalida = document.getElementById('btn-salida');
    const timelineSection = document.getElementById('timeline-section');
    
    if(srv.status === 'pending') {
        statusBadge.textContent = 'PENDIENTE';
        statusBadge.className = 'status-badge';
        btnLlegada.disabled = false;
        btnSalida.disabled = true;
        timelineSection.style.display = 'none';
    } else if(srv.status === 'active') {
        statusBadge.textContent = 'EN CURSO';
        statusBadge.className = 'status-badge active';
        btnLlegada.disabled = true;
        btnSalida.disabled = !srv.entryTime;
        timelineSection.style.display = 'block';
        renderTimeline(srv);
    } else if(srv.status === 'completed') {
        statusBadge.textContent = 'COMPLETADO';
        statusBadge.className = 'status-badge completed';
        btnLlegada.disabled = true;
        btnSalida.disabled = true;
        timelineSection.style.display = 'block';
        renderTimeline(srv);
    }
}

function renderTimeline(srv) {
    const timeline = document.getElementById('timeline');
    timeline.innerHTML = '';
    
    const events = [
        { time: srv.citationTime, content: 'Hora de citación programada', completed: true },
        { time: srv.entryTime, content: 'Ingreso a planta registrado', completed: !!srv.entryTime },
        { time: srv.exitTime, content: 'Salida de planta registrada', completed: !!srv.exitTime }
    ];
    
    if(srv.validated) {
        events.push({ time: 'Validado', content: 'Estadía aprobada por Agrosuper', completed: true });
    }
    
    events.forEach(event => {
        if(event.time) {
            const item = document.createElement('div');
            item.className = `timeline-item ${event.completed ? 'completed' : ''}`;
            item.innerHTML = `
                <div class="timeline-time">${event.time}</div>
                <div class="timeline-content">${event.content}</div>
            `;
            timeline.appendChild(item);
        }
    });
}

function driverAction(action) {
    const srv = services.find(s => s.id === currentServiceId);
    const now = new Date();
    const timeString = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const dateString = now.toLocaleDateString('es-ES');
    
    if(action === 'llegada') {
        srv.entryTime = timeString;
        srv.status = 'active';
        activityStats.ingresos++;
        activityStats.enPlanta++;
        
        showToast('Llegada registrada con GPS', 'success');
        loadDriverView(srv);
        updateActivityStats();
    } else if(action === 'salida') {
        srv.exitTime = timeString;
        srv.status = 'completed';
        activityStats.salidas++;
        activityStats.enPlanta--;
        activityStats.completados++;
        
        // Calculate Stay
        if(srv.entryTime) {
            const entry = new Date(`2026-03-19T${srv.entryTime}:00`);
            const exit = new Date(`2026-03-19T${srv.exitTime}:00`);
            const diffMs = exit - entry;
            const diffHrs = diffMs / 3600000;
            
            srv.stayHours = diffHrs.toFixed(2);
            srv.billableHours = (diffHrs > srv.freeHours) ? (diffHrs - srv.freeHours).toFixed(2) : 0;
        }
        
        showToast('Salida registrada. Servicio Completado.', 'success');
        loadDriverView(srv);
        updateActivityStats();
        
        setTimeout(() => {
            switchView('transportista');
            renderServices();
            updateKPIs();
        }, 2000);
    }
}

function uploadEvidence() {
    showToast('Función de subida de fotos - En desarrollo', 'warning');
}

// ============================================
// Planta Module
// ============================================
function renderPlantList() {
    const container = document.getElementById('plant-scan-list');
    container.innerHTML = '';
    
    const activeServices = services.filter(s => s.status === 'active' || s.status === 'pending');
    
    if(activeServices.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No hay servicios activos para timbrar.</p>';
        return;
    }
    
    activeServices.forEach(srv => {
        const div = document.createElement('div');
        div.className = 'vehicle-item';
        div.innerHTML = `
            <div class="vehicle-info">
                <div class="vehicle-icon">
                    <i class="fas fa-truck"></i>
                </div>
                <div class="vehicle-details">
                    <strong>${srv.patent}</strong>
                    <span>${srv.driver} - ${srv.plant}</span>
                </div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="prepareTimbre('${srv.id}')">
                <i class="fas fa-qrcode"></i> Escanear
            </button>
        `;
        container.appendChild(div);
    });
}

function prepareTimbre(id) {
    const srv = services.find(s => s.id === id);
    document.getElementById('plant-timbre-panel').style.display = 'block';
    document.getElementById('timbre-patente').textContent = srv.patent;
    document.getElementById('timbre-conductor').textContent = srv.driver;
    document.getElementById('timbre-plant').textContent = srv.plant;
    
    const now = new Date();
    const timeString = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const dateString = now.toLocaleDateString('es-ES');
    
    document.getElementById('timbre-hora').textContent = timeString;
    document.getElementById('timbre-fecha').textContent = dateString;
    
    currentServiceId = id;
    
    const typeBadge = document.getElementById('timbre-type-badge');
    if(!srv.entryTime) {
        typeBadge.textContent = 'INGRESO';
        typeBadge.className = 'badge badge-info';
    } else {
        typeBadge.textContent = 'SALIDA';
        typeBadge.className = 'badge badge-success';
    }
    
    // Scroll to panel
    document.getElementById('plant-timbre-panel').scrollIntoView({ behavior: 'smooth' });
}

function confirmTimbre() {
    const srv = services.find(s => s.id === currentServiceId);
    const now = new Date();
    const timeString = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    
    if(!srv.entryTime) {
        srv.entryTime = timeString;
        srv.status = 'active';
        activityStats.ingresos++;
        activityStats.enPlanta++;
        showToast('Timbre de INGRESO registrado', 'success');
    } else {
        srv.exitTime = timeString;
        srv.status = 'completed';
        activityStats.salidas++;
        activityStats.enPlanta--;
        activityStats.completados++;
        
        // Calculate Stay
        const entry = new Date(`2026-03-19T${srv.entryTime}:00`);
        const exit = new Date(`2026-03-19T${srv.exitTime}:00`);
        const diffMs = exit - entry;
        const diffHrs = diffMs / 3600000;
        srv.stayHours = diffHrs.toFixed(2);
        srv.billableHours = (diffHrs > srv.freeHours) ? (diffHrs - srv.freeHours).toFixed(2) : 0;
        
        showToast('Timbre de SALIDA registrado', 'success');
    }
    
    document.getElementById('plant-timbre-panel').style.display = 'none';
    renderPlantList();
    updateActivityStats();
}

function cancelTimbre() {
    document.getElementById('plant-timbre-panel').style.display = 'none';
    currentServiceId = null;
}

function updateActivityStats() {
    document.getElementById('activity-ingresos').textContent = activityStats.ingresos;
    document.getElementById('activity-salidas').textContent = activityStats.salidas;
    document.getElementById('activity-en-planta').textContent = activityStats.enPlanta;
    document.getElementById('activity-completados').textContent = activityStats.completados;
}

// ============================================
// Agrosuper Module
// ============================================
function renderAgrosuperTable() {
    const tbody = document.getElementById('agrosuper-table');
    tbody.innerHTML = '';
    
    const completedServices = services.filter(s => s.status === 'completed');
    
    if(completedServices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="12" style="text-align: center; padding: 3rem; color: var(--text-secondary);">No hay servicios completados para validar</td></tr>';
        return;
    }
    
    completedServices.forEach(srv => {
        const isLate = parseFloat(srv.stayHours) > srv.freeHours;
        const statusClass = srv.validated ? 'badge-success' : 'badge-warning';
        const statusText = srv.validated ? 'VALIDADO' : 'PENDIENTE';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <input type="checkbox" class="service-checkbox" value="${srv.id}" ${srv.validated ? 'disabled' : ''}>
            </td>
            <td><strong>${srv.id}</strong></td>
            <td>${srv.order}</td>
            <td>TRAST Logistics</td>
            <td>${srv.plant}</td>
            <td>${srv.entryTime || '-'}</td>
            <td>${srv.exitTime || '-'}</td>
            <td>${srv.stayHours} hrs</td>
            <td>${srv.freeHours} hrs</td>
            <td style="color: ${isLate ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                ${srv.billableHours} hrs
            </td>
            <td>
                <span class="badge ${statusClass}">${statusText}</span>
            </td>
            <td>
                ${srv.validated 
                    ? '<button class="btn btn-outline btn-sm" disabled><i class="fas fa-check"></i> Validado</button>'
                    : `<button class="btn btn-success btn-sm" onclick="validateStay('${srv.id}')"><i class="fas fa-check"></i> Validar</button>`
                }
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function validateStay(id) {
    const srv = services.find(s => s.id === id);
    srv.validated = true;
    showToast(`Servicio ${id} validado para facturación`, 'success');
    renderAgrosuperTable();
    updateKPIs();
}

function toggleSelectAll() {
    const selectAll = document.getElementById('select-all');
    const checkboxes = document.querySelectorAll('.service-checkbox');
    checkboxes.forEach(cb => {
        if(!cb.disabled) {
            cb.checked = selectAll.checked;
        }
    });
}

function batchValidate() {
    const checkboxes = document.querySelectorAll('.service-checkbox:checked');
    let count = 0;
    
    checkboxes.forEach(cb => {
        const srv = services.find(s => s.id === cb.value);
        if(srv && !srv.validated) {
            srv.validated = true;
            count++;
        }
    });
    
    if(count > 0) {
        showToast(`${count} servicios validados en lote`, 'success');
        renderAgrosuperTable();
        updateKPIs();
    } else {
        showToast('No hay servicios seleccionados para validar', 'warning');
    }
}

function exportReport() {
    showToast('Reporte exportado a Excel', 'success');
}

// ============================================
// Toast Notifications
// ============================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = toast.querySelector('.toast-message');
    const toastIcon = toast.querySelector('.toast-icon i');
    
    toastMessage.textContent = message;
    toast.className = `toast show ${type}`;
    
    if(type === 'success') {
        toastIcon.className = 'fas fa-check-circle';
        toast.querySelector('.toast-icon').style.color = 'var(--success)';
    } else if(type === 'error') {
        toastIcon.className = 'fas fa-times-circle';
        toast.querySelector('.toast-icon').style.color = 'var(--danger)';
    } else if(type === 'warning') {
        toastIcon.className = 'fas fa-exclamation-triangle';
        toast.querySelector('.toast-icon').style.color = 'var(--warning)';
    }
    
    setTimeout(() => {
        closeToast();
    }, 4000);
}

function closeToast() {
    const toast = document.getElementById('toast');
    toast.classList.remove('show');
}

// ============================================
// Utility Functions
// ============================================
function resetData() {
    if(confirm('¿Resetear todos los datos de la demo?')) {
        location.reload();
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('info-modal');
    if(event.target === modal) {
        closeModal();
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
    updateDate();
    updateAppTime();
    setInterval(updateAppTime, 60000);
});