(() => {
    /* ------------------------------------------------------------------
     *  Section constructors
     * ------------------------------------------------------------------ */
    function createSimpleSection(id) {
        const sec = document.createElement('section');
        sec.className = 'section';
        const h = document.createElement('h2');
        h.textContent = id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const p = document.createElement('p');
        p.textContent = 'Content for this module will be added later.';
        sec.append(h, p);
        return sec;
    }

    function createStudentsSection() {
        const sec = document.createElement('section');
        sec.className = 'section';

        const header = document.createElement('h2');
        header.textContent = 'Students';

        const addBtn = document.createElement('button');
        addBtn.className = 'btn btn-primary';
        addBtn.textContent = 'Add Student';
        addBtn.addEventListener('click', () => openStudentForm());

        const table = document.createElement('table');
        table.className = 'table';
        const thead = document.createElement('thead');
        thead.innerHTML = `
            <tr>
                <th>Name</th><th>Class</th><th>Roll No.</th><th>Actions</th>
            </tr>`;
        const tbody = document.createElement('tbody');

        if (store.students.length === 0) {
            const empty = document.createElement('p');
            empty.textContent = 'No students yet.';
            sec.append(header, addBtn, empty);
            return sec;
        }

        store.students.forEach((st, idx) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${st.name}</td>
                <td>${st.class}</td>
                <td>${st.roll}</td>
                <td>
                    <button class="btn btn-secondary" data-index="${idx}" data-action="edit">Edit</button>
                    <button class="btn btn-secondary" data-index="${idx}" data-action="delete">Delete</button>
                </td>`;
            tbody.appendChild(tr);
        });

        table.append(thead, tbody);
        sec.append(header, addBtn, table);

        /* ------------------------------------------------------------------
         *  Row actions
         * ------------------------------------------------------------------ */
        tbody.addEventListener('click', (e) => {
            if (e.target.tagName !== 'BUTTON') return;
            const idx = e.target.dataset.index;
            const action = e.target.dataset.action;
            if (action === 'edit') {
                openStudentForm(store.students[idx], idx);
            } else if (action === 'delete') {
                if (confirm('Delete this student?')) {
                    store.students.splice(idx, 1);
                    saveStore();
                    render();
                }
            }
        });

        return sec;
    }

    /* ------------------------------------------------------------------
     *  Modal helpers
     * ------------------------------------------------------------------ */
    function openModal(title, bodyHtml, onSave) {
        modalTitle.textContent = title;
        modalBody.innerHTML = bodyHtml;
        modal.showModal();

        const form = modal.querySelector('form');
        const submit = form.querySelector('button[type="submit"]');
        submit.onclick = (e) => {
            e.preventDefault();
            onSave(new FormData(form));
            modal.close();
        };
    }

    function openStudentForm(data = {}, index = null) {
        const html = `
            <form>
                <label>Name<br>
                    <input name="name" type="text" required value="${data.name || ''}">
                </label>
                <label>Class<br>
                    <input name="class" type="text" required value="${data.class || ''}">
                </label>
                <label>Roll No.<br>
                    <input name="roll" type="number" required value="${data.roll || ''}">
                </label>
                <div style="margin-top:1rem;">
                    <button type="submit" class="btn btn-primary">${index === null ? 'Add' : 'Save'}</button>
                </div>
            </form>`;
        openModal(index === null ? 'Add Student' : 'Edit Student', html, (formData) => {
            const student = {
                name: formData.get('name').trim(),
                class: formData.get('class').trim(),
                roll: Number(formData.get('roll'))
            };
            if (index === null) {
                store.students.push(student);
            } else {
                store.students[index] = student;
            }
            saveStore();
            render();
        });
    }

    /* ------------------------------------------------------------------
     *  Routing
     * ------------------------------------------------------------------ */
    function render() {
        const hash = location.hash.slice(1) || 'students';
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${hash}`));
        main.innerHTML = '';
        const creator = sections[hash];
        if (creator) {
            const sec = creator(hash);
            sec.classList.add('active');
            main.appendChild(sec);
        } else {
            main.textContent = 'Module not found';
        }
        if (nav.classList.contains('open')) {
            nav.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    }

    /* ------------------------------------------------------------------
     *  DOM references & data store
     * ------------------------------------------------------------------ */
    const sections = {
        students: createStudentsSection,
        parents: createSimpleSection,
        admissions: createSimpleSection,
        classes: createSimpleSection,
        subjects: createSimpleSection,
        teachers: createSimpleSection,
        timetable: createSimpleSection,
        attendance: createSimpleSection,
        'staff-attendance': createSimpleSection,
        homework: createSimpleSection,
        exams: createSimpleSection,
        results: createSimpleSection,
        fees: createSimpleSection,
        scholarships: createSimpleSection,
        library: createSimpleSection,
        transport: createSimpleSection
    };

    const main = document.getElementById('main-content');
    const navLinks = document.querySelectorAll('.nav-link');
    const nav = document.getElementById('nav');
    const menuToggle = document.querySelector('.menu-toggle');
    const modal = document.getElementById('modal');
    const modalTitle = modal.querySelector('.modal-title');
    const modalBody = modal.querySelector('.modal-body');
    const modalCancel = document.getElementById('modal-cancel');

    const store = {
        students: JSON.parse(localStorage.getItem('students') || '[]')
    };

    function saveStore() {
        localStorage.setItem('students', JSON.stringify(store.students));
    }

    window.addEventListener('hashchange', render);
    render();

    /* ------------------------------------------------------------------
     *  Mobile nav toggle
     * ------------------------------------------------------------------ */
    menuToggle.addEventListener('click', () => {
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!expanded));
        nav.classList.toggle('open');
    });

    modalCancel.addEventListener('click', () => modal.close());
})();