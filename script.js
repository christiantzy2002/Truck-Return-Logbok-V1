document.addEventListener('DOMContentLoaded', () => {
    if (window.appInitialized) return;
    window.appInitialized = true;
    // Your web app's Firebase configuration
    const firebaseConfig = {
      apiKey: "AIzaSyBVPIOpKa915ziebGNPa2trVyn_RzHTmMM",
      authDomain: "truck-log-book-mnc.firebaseapp.com",
      projectId: "truck-log-book-mnc",
      storageBucket: "truck-log-book-mnc.firebasestorage.app",
      messagingSenderId: "660931633255",
      appId: "1:660931633255:web:dc4e23f7c42d60df1cb4c2",
      measurementId: "G-ZJ9W5R62Y0"
    };

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();

    const form = document.getElementById('logForm');
    const tableBody = document.querySelector('#logTable tbody');
    const setCurrentTimeBtn = document.getElementById('setCurrentTime');
    const dateReceivedInput = document.getElementById('dateReceived');
    const hourInput = document.getElementById('hour');
    const minuteInput = document.getElementById('minute');
    const ampmSelect = document.getElementById('ampm');
    const truckerSelect = document.getElementById('truckerSelect');
    const truckerInput = document.getElementById('truckerInput');
    const truckerOther = document.getElementById('truckerOther');
    const boCheckBySelect = document.getElementById('boCheckBySelect');
    const boInput = document.getElementById('boInput');
    const boOther = document.getElementById('boOther');
    const addTab = document.getElementById('addTab');
    const viewTab = document.getElementById('viewTab');
    const addModal = document.getElementById('addModal');
    const viewModal = document.getElementById('viewModal');
    const exportBtn = document.getElementById('exportExcel');
    const clearAllDataBtn = document.getElementById('clearAllData');
    const editModal = document.getElementById('editModal');
    const editForm = document.getElementById('editForm');
    const removeModal = document.getElementById('removeModal');
    const clearAllModal = document.getElementById('clearAllModal');
    const confirmRemoveBtn = document.getElementById('confirmRemove');
    const cancelRemoveBtn = document.getElementById('cancelRemove');
    const confirmClearAllBtn = document.getElementById('confirmClearAll');
    const cancelClearAllBtn = document.getElementById('cancelClearAll');
    const closeModals = document.querySelectorAll('.close');
    const searchInput = document.getElementById('searchInput');
    const editTruckerSelect = document.getElementById('editTruckerSelect');
    const editTruckerInput = document.getElementById('editTruckerInput');
    const editTruckerOther = document.getElementById('editTruckerOther');
    const editBoCheckBySelect = document.getElementById('editBoCheckBySelect');
    const editBoInput = document.getElementById('editBoInput');
    const editBoOther = document.getElementById('editBoOther');

    // Set current date automatically
    const now = new Date();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    dateReceivedInput.value = now.toISOString().split('T')[0];

    // Real-time date update
    function updateCurrentDate() {
        const currentNow = new Date();
        dateReceivedInput.value = currentNow.toISOString().split('T')[0];
    }
    setInterval(updateCurrentDate, 60000); // Check every minute for date change

    // Load existing logs from Firestore in real-time
    let logs = [];
    db.collection('truckLogs').onSnapshot({includeMetadataChanges: true}, (querySnapshot) => {
        if (querySnapshot.metadata.hasPendingWrites) {
            return;
        }
        logs = [];
        querySnapshot.forEach((doc) => {
            logs.push({ ...doc.data(), id: doc.id });
        });
        logs.sort((a, b) => {
            const dateA = parseDateTime(a.dateReceived, a.arrivalTime);
            const dateB = parseDateTime(b.dateReceived, b.arrivalTime);
            return dateA - dateB;
        });
        if (viewModal.style.display === 'block') {
            renderLogs(searchInput.value);
        }
    });

    function parseDateTime(dateStr, timeStr) {
        const [monthName, day, year] = dateStr.split(' ');
        const monthIndex = months.indexOf(monthName);
        const cleanDay = parseInt(day.replace(',', ''));
        const [time, ampm] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (ampm === 'PM' && hours !== 12) hours += 12;
        if (ampm === 'AM' && hours === 12) hours = 0;
        return new Date(year, monthIndex, cleanDay, hours, minutes).getTime();
    }

    // Handle trucker select change for add
    truckerSelect.addEventListener('change', () => {
        if (truckerSelect.value === 'Others') {
            truckerOther.style.display = 'block';
            truckerInput.required = true;
        } else {
            truckerOther.style.display = 'none';
            truckerInput.required = false;
            truckerInput.value = '';
        }
    });

    // Handle boCheckBy select change for add
    boCheckBySelect.addEventListener('change', () => {
        if (boCheckBySelect.value === 'Others') {
            boOther.style.display = 'block';
            boInput.required = true;
        } else {
            boOther.style.display = 'none';
            boInput.required = false;
            boInput.value = '';
        }
    });

    // Handle trucker select change for edit
    editTruckerSelect.addEventListener('change', () => {
        if (editTruckerSelect.value === 'Others') {
            editTruckerOther.style.display = 'block';
            editTruckerInput.required = true;
        } else {
            editTruckerOther.style.display = 'none';
            editTruckerInput.required = false;
            editTruckerInput.value = '';
        }
    });

    // Handle boCheckBy select change for edit
    editBoCheckBySelect.addEventListener('change', () => {
        if (editBoCheckBySelect.value === 'Others') {
            editBoOther.style.display = 'block';
            editBoInput.required = true;
        } else {
            editBoOther.style.display = 'none';
            editBoInput.required = false;
            editBoInput.value = '';
        }
    });

    // Set current time in 12-hour format
    setCurrentTimeBtn.addEventListener('click', () => {
        const now = new Date();
        let hours = now.getHours() % 12 || 12;
        let minutes = now.getMinutes();
        hours = hours < 10 ? '0' + hours : hours;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        hourInput.value = hours;
        minuteInput.value = minutes;
        ampmSelect.value = now.getHours() >= 12 ? 'PM' : 'AM';
    });

    // Tab switching
    addTab.addEventListener('click', () => {
        addModal.style.display = 'block';
        viewModal.style.display = 'none';
        removeModal.style.display = 'none';
        editModal.style.display = 'none';
        clearAllModal.style.display = 'none';
        addTab.classList.add('active');
        viewTab.classList.remove('active');
    });

    viewTab.addEventListener('click', () => {
        addModal.style.display = 'none';
        viewModal.style.display = 'block';
        removeModal.style.display = 'none';
        editModal.style.display = 'none';
        clearAllModal.style.display = 'none';
        viewTab.classList.add('active');
        addTab.classList.remove('active');
        renderLogs(searchInput.value);
    });

    // Show Add Modal by default
    addModal.style.display = 'block';

    let submitting = false;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (submitting) return;
        submitting = true;
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;

        // Validate others inputs if selected
        if (truckerSelect.value === 'Others' && !truckerInput.value.trim()) {
            alert('Please specify the other trucker.');
            submitting = false;
            submitBtn.disabled = false;
            return;
        }
        if (boCheckBySelect.value === 'Others' && !boInput.value.trim()) {
            alert('Please specify the other BO Checked By.');
            submitting = false;
            submitBtn.disabled = false;
            return;
        }
        if (!hourInput.value.trim() || !minuteInput.value.trim() || !hourInput.checkValidity() || !minuteInput.checkValidity()) {
            alert('Please enter a valid arrival time (HH:MM AM/PM).');
            submitting = false;
            submitBtn.disabled = false;
            return;
        }

        const addDate = new Date(dateReceivedInput.value);
        const dateReceived = `${months[addDate.getMonth()]} ${addDate.getDate()}, ${addDate.getFullYear()}`;

        const log = {
            dateReceived: dateReceived,
            arrivalTime: `${hourInput.value}:${minuteInput.value} ${ampmSelect.value}`,
            trucker: truckerSelect.value === 'Others' ? truckerInput.value : truckerSelect.value,
            plateNo: document.getElementById('plateNo').value,
            cluster: document.getElementById('cluster').value,
            crates: document.getElementById('crates').value,
            bo: document.getElementById('bo').value,
            boCheckBy: boCheckBySelect.value === 'Others' ? boInput.value : boCheckBySelect.value,
            remarks: document.getElementById('remarks').value
        };

        db.collection('truckLogs').add(log).then((docRef) => {
            form.reset();
            dateReceivedInput.value = now.toISOString().split('T')[0];
            truckerOther.style.display = 'none';
            boOther.style.display = 'none';
            truckerInput.required = false;
            boInput.required = false;
            addModal.style.display = 'none';
            viewModal.style.display = 'block';
            viewTab.classList.add('active');
            addTab.classList.remove('active');
            renderLogs(searchInput.value);
            submitting = false;
            submitBtn.disabled = false;
        }).catch(error => {
            console.error("Error adding document: ", error);
            submitting = false;
            submitBtn.disabled = false;
        });
    });

    exportBtn.addEventListener('click', () => {
        exportToExcel();
    });

    clearAllDataBtn.addEventListener('click', () => {
        if (logs.length === 0) {
            alert('No data to clear.');
            return;
        }
        clearAllModal.style.display = 'block';
    });

    let renderTimeout;
    function renderLogs(searchTerm = '') {
        if (renderTimeout) clearTimeout(renderTimeout);
        renderTimeout = setTimeout(() => {
            tableBody.innerHTML = '';
            const filteredLogs = logs.filter(log => 
                Object.values(log).some(value => typeof value === 'string' && value.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            filteredLogs.forEach((log) => {
                const row = document.createElement('tr');
                const fields = ['dateReceived', 'arrivalTime', 'trucker', 'plateNo', 'cluster', 'crates', 'bo', 'boCheckBy', 'remarks'];
                fields.forEach((field, i) => {
                    const cell = document.createElement('td');
                    const value = log[field];
                    if (i === 8) {
                        cell.innerHTML = value.replace(/\n/g, '<br>');
                    } else {
                        cell.textContent = value;
                    }
                    row.appendChild(cell);
                });
                const actionCell = document.createElement('td');
                const editBtn = document.createElement('button');
                editBtn.textContent = 'Edit';
                editBtn.className = 'action-btn edit';
                actionCell.appendChild(editBtn);
                const removeBtn = document.createElement('button');
                removeBtn.textContent = 'Remove';
                removeBtn.className = 'action-btn remove';
                removeBtn.dataset.id = log.id;
                actionCell.appendChild(removeBtn);
                row.appendChild(actionCell);

                editBtn.addEventListener('click', () => editLog(log.id));
                removeBtn.addEventListener('click', () => showRemoveModal(log.id));
                tableBody.appendChild(row);
            });
        }, 100);
    }

    function showRemoveModal(id) {
        removeModal.style.display = 'block';
        confirmRemoveBtn.dataset.id = id;
    }

    function editLog(id) {
        const log = logs.find(l => l.id === id);
        editModal.style.display = 'block';
        const dateParts = log.dateReceived.split(' ');
        const monthIndex = months.findIndex(m => m === dateParts[0]);
        const day = parseInt(dateParts[1].replace(',', ''));
        const year = parseInt(dateParts[2]);
        const formattedDate = `${year}-${(monthIndex + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        document.getElementById('editDateReceived').value = formattedDate;
        const [time, period] = log.arrivalTime.split(' ');
        const [hours, minutes] = time.split(':');
        document.getElementById('editHour').value = hours;
        document.getElementById('editMinute').value = minutes;
        document.getElementById('editAmpm').value = period;
        editTruckerSelect.value = ['DREAM', 'LLEYTON', 'AIR SPEED', 'PCL', 'FAST'].includes(log.trucker) ? log.trucker : 'Others';
        if (editTruckerSelect.value === 'Others') {
            editTruckerOther.style.display = 'block';
            editTruckerInput.value = log.trucker;
            editTruckerInput.required = true;
        } else {
            editTruckerOther.style.display = 'none';
            editTruckerInput.required = false;
            editTruckerInput.value = '';
        }
        document.getElementById('editPlateNo').value = log.plateNo;
        document.getElementById('editCluster').value = log.cluster;
        document.getElementById('editCrates').value = log.crates;
        document.getElementById('editBo').value = log.bo;
        editBoCheckBySelect.value = ['C.Datingaling', 'A. Gonzales', 'C. Factor'].includes(log.boCheckBy) ? log.boCheckBy : 'Others';
        if (editBoCheckBySelect.value === 'Others') {
            editBoOther.style.display = 'block';
            editBoInput.value = log.boCheckBy;
            editBoInput.required = true;
        } else {
            editBoOther.style.display = 'none';
            editBoInput.required = false;
            editBoInput.value = '';
        }
        document.getElementById('editRemarks').value = log.remarks;

        editForm.dataset.id = id;
    }

    function removeLog(id) {
        db.collection('truckLogs').doc(id).delete().then(() => {
            removeModal.style.display = 'none';
        }).catch(error => {
            console.error("Error removing document: ", error);
        });
    }

    function clearAllLogs() {
        const batch = db.batch();
        logs.forEach(log => {
            const docRef = db.collection('truckLogs').doc(log.id);
            batch.delete(docRef);
        });
        batch.commit().then(() => {
            clearAllModal.style.display = 'none';
        }).catch(error => {
            console.error("Error clearing documents: ", error);
        });
    }

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = editForm.dataset.id;
        const editHour = document.getElementById('editHour');
        const editMinute = document.getElementById('editMinute');

        if ((editTruckerSelect.value === 'Others' && !editTruckerInput.value.trim()) || (editBoCheckBySelect.value === 'Others' && !editBoInput.value.trim())) {
            alert('Please specify the other trucker or BO Checked By.');
            return;
        }
        if (!editHour.value.trim() || !editMinute.value.trim() || !editHour.checkValidity() || !editMinute.checkValidity()) {
            alert('Please enter a valid arrival time (HH:MM AM/PM).');
            return;
        }

        const editDate = new Date(document.getElementById('editDateReceived').value);
        const dateReceived = `${months[editDate.getMonth()]} ${editDate.getDate()}, ${editDate.getFullYear()}`;

        const updatedLog = {
            dateReceived: dateReceived,
            arrivalTime: `${editHour.value}:${editMinute.value} ${document.getElementById('editAmpm').value}`,
            trucker: editTruckerSelect.value === 'Others' ? editTruckerInput.value : editTruckerSelect.value,
            plateNo: document.getElementById('editPlateNo').value,
            cluster: document.getElementById('editCluster').value,
            crates: document.getElementById('editCrates').value,
            bo: document.getElementById('editBo').value,
            boCheckBy: editBoCheckBySelect.value === 'Others' ? editBoInput.value : editBoCheckBySelect.value,
            remarks: document.getElementById('editRemarks').value
        };

        db.collection('truckLogs').doc(id).update(updatedLog).then(() => {
            editModal.style.display = 'none';
        }).catch(error => {
            console.error("Error updating document: ", error);
        });
    });

    confirmRemoveBtn.addEventListener('click', () => {
        const id = confirmRemoveBtn.dataset.id;
        removeLog(id);
    });

    cancelRemoveBtn.addEventListener('click', () => {
        removeModal.style.display = 'none';
    });

    confirmClearAllBtn.addEventListener('click', () => {
        clearAllLogs();
    });

    cancelClearAllBtn.addEventListener('click', () => {
        clearAllModal.style.display = 'none';
    });

    closeModals.forEach(close => {
        close.addEventListener('click', () => {
            addModal.style.display = 'none';
            viewModal.style.display = 'none';
            editModal.style.display = 'none';
            removeModal.style.display = 'none';
            clearAllModal.style.display = 'none';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === addModal || e.target === viewModal || e.target === editModal || e.target === removeModal || e.target === clearAllModal) {
            addModal.style.display = 'none';
            viewModal.style.display = 'none';
            editModal.style.display = 'none';
            removeModal.style.display = 'none';
            clearAllModal.style.display = 'none';
        }
    });

    function exportToExcel() {
        const exportDate = new Date();
        const ws = XLSX.utils.json_to_sheet(logs.map(log => ({
            "Date Received": log.dateReceived,
            "Arrival Time": log.arrivalTime,
            "Trucker": log.trucker,
            "Plate No.": log.plateNo,
            "Cluster": log.cluster,
            "Crates": log.crates,
            "BO": log.bo,
            "BO Checked By": log.boCheckBy,
            "Remarks": log.remarks
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Logs");
        XLSX.writeFile(wb, `TRUCK RETURN LOGBOOK - ${months[exportDate.getMonth()]} ${exportDate.getDate()} ${exportDate.getFullYear()}.xlsx`);
    }

    // Search functionality
    searchInput.addEventListener('keyup', () => {
        renderLogs(searchInput.value);
    });

    // Sorting functionality
    const tableHeaders = document.querySelectorAll('#logTable th[data-sort]');
    let sortDirections = {};
    tableHeaders.forEach(header => {
        const key = header.dataset.sort;
        sortDirections[key] = 'asc';
        header.addEventListener('click', () => {
            const direction = sortDirections[key] === 'asc' ? 'desc' : 'asc';
            sortDirections[key] = direction;
            logs.sort((a, b) => {
                let valA = a[key];
                let valB = b[key];
                if (key === 'crates' || key === 'bo') {
                    valA = parseFloat(valA);
                    valB = parseFloat(valB);
                } else if (key === 'dateReceived') {
                    valA = new Date(valA);
                    valB = new Date(valB);
                } else if (key === 'arrivalTime') {
                    function parseTime(t) {
                        let [time, ampm] = t.split(' ');
                        let [h, m] = time.split(':').map(Number);
                        if (ampm === 'PM' && h !== 12) h += 12;
                        if (ampm === 'AM' && h === 12) h = 0;
                        return h * 60 + m;
                    }
                    valA = parseTime(valA);
                    valB = parseTime(valB);
                }
                if (valA < valB) return direction === 'asc' ? -1 : 1;
                if (valA > valB) return direction === 'asc' ? 1 : -1;
                return 0;
            });
            renderLogs(searchInput.value);
        });
    });
});