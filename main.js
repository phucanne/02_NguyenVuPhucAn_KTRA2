        // KHAI BAO BIEN TOAN CUC
        // Mang luu tru tat ca phieu muon
        let borrows = [];
        
        // Luu ma phieu dang duoc sua (null neu dang them moi)
        let editingBorrowId = null;

        // ============================================
        // 1. KHOI TAO & LOCAL STORAGE
        // ============================================
        
        /**
         * Ham khoi tao ban dau
         * - Doc du lieu tu Local Storage
         * - Hien thi bang
         * - Cap nhat thong ke
         */
        function init() {
            loadFromLocalStorage();
            renderTable();
            updateStats();
        }

        /**
         * Doc du lieu tu Local Storage
         * Key: 'library_borrows'
         * Neu chua co thi tao du lieu mau de demo
         */
        function loadFromLocalStorage() {
            const stored = localStorage.getItem('library_borrows');
            if (stored) {
                borrows = JSON.parse(stored);
            } else {
                // Du lieu mau
                borrows = [
                    {
                        borrowId: "PM-1001",
                        fullName: "Nguyen Van A",
                        bookCode: "BK12345",
                        category: "CNTT",
                        borrowDate: "2026-06-01",
                        dueDate: "2026-06-15",
                        phone: "0912345678",
                        email: "nguyenvana@library.vn",
                        status: "Dang muon",
                        notes: "Sach con tot"
                    },
                    {
                        borrowId: "PM-1002",
                        fullName: "Tran Thi B",
                        bookCode: "BK67890",
                        category: "Kinh te",
                        borrowDate: "2026-05-20",
                        dueDate: "2026-06-10",
                        phone: "0987654321",
                        email: "tranthib@library.vn",
                        status: "Da tra",
                        notes: ""
                    }
                ];
                saveToLocalStorage();
            }
        }

        /**
         * Luu mang borrows vao Local Storage
         */
        function saveToLocalStorage() {
            localStorage.setItem('library_borrows', JSON.stringify(borrows));
        }

        // ============================================
        // 2. HIEN THI DU LIEU (BANG & THONG KE)
        // ============================================
        
        /**
         * Hien thi bang danh sach phieu muon
         * Moi dong co nut Sua va Xoa
         */
        function renderTable() {
            const tbody = document.getElementById('borrowList');
            
            // Truong hop khong co du lieu
            if (!borrows.length) {
                tbody.innerHTML = '<tr class="empty-row"><td colspan="11">Chua co phieu muon nao. Hay them phieu moi!</td></tr>';
                return;
            }

            // Tao tung dong trong bang
            let htmlContent = '';
            for (let i = 0; i < borrows.length; i++) {
                const borrow = borrows[i];
                htmlContent += `
                    <tr>
                        <td><strong>${escapeHtml(borrow.borrowId)}</strong></td>
                        <td>${escapeHtml(borrow.fullName)}</td>
                        <td>${escapeHtml(borrow.bookCode)}</td>
                        <td>${escapeHtml(borrow.category)}</td>
                        <td>${formatDate(borrow.borrowDate)}</td>
                        <td>${formatDate(borrow.dueDate)}</td>
                        <td>${escapeHtml(borrow.phone)}</td>
                        <td>${escapeHtml(borrow.email)}</td>
                        <td><span class="status-badge ${borrow.status === 'Dang muon' ? 'status-borrowing' : 'status-returned'}">${borrow.status}</span></td>
                        <td style="max-width:150px; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(borrow.notes || '---')}</td>
                        <td>
                            <button class="btn-edit" onclick="editBorrow('${borrow.borrowId}')">Sua</button>
                            <button class="btn-delete" onclick="deleteBorrow('${borrow.borrowId}')">Xoa</button>
                        </td>
                    </tr>
                `;
            }
            tbody.innerHTML = htmlContent;
        }

        /**
         * Cap nhat 3 chi so thong ke
         * - Tong so phieu
         * - So phieu dang muon
         * - So phieu da tra
         */
        function updateStats() {
            const total = borrows.length;
            const borrowing = borrows.filter(b => b.status === 'Dang muon').length;
            const returned = borrows.filter(b => b.status === 'Da tra').length;
            
            document.getElementById('totalCount').innerText = total;
            document.getElementById('borrowingCount').innerText = borrowing;
            document.getElementById('returnedCount').innerText = returned;
        }

        /**
         * Dinh dang ngay tu YYYY-MM-DD sang DD/MM/YYYY
         */
        function formatDate(dateStr) {
            if (!dateStr) return '';
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return parts[2] + '/' + parts[1] + '/' + parts[0];
            }
            return dateStr;
        }

        /**
         * Escape ky tu dac biet de tranh XSS
         */
        function escapeHtml(str) {
            if (!str) return '';
            return str
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
        }

        /**
         * Kiem tra ghi chu co chua the HTML nguy hiem khong
         */
        function containsHtmlTags(str) {
            if (!str) return false;
            const htmlRegex = /<(script|iframe|img)[^>]*>/i;
            return htmlRegex.test(str);
        }

        // ============================================
        // 3. VALIDATION (DAY DU 10 QUY TAC)
        // ============================================
        
        /**
         * Kiem tra toan bo du lieu nhap vao form
         * @param {boolean} isEdit - true neu dang sua, false neu them moi
         * @returns {boolean} - true neu hop le, false neu co loi
         */
        function validateForm(isEdit) {
            let isValid = true;
            
            // Xoa tat ca thong bao loi cu
            const errorIds = ['borrowIdError', 'fullNameError', 'bookCodeError', 'categoryError', 
                              'borrowDateError', 'dueDateError', 'phoneError', 'emailError', 
                              'statusError', 'notesError'];
            for (let i = 0; i < errorIds.length; i++) {
                document.getElementById(errorIds[i]).innerText = '';
            }

            // Lay gia tri tu cac o input
            const borrowId = document.getElementById('borrowId').value.trim();
            const fullName = document.getElementById('fullName').value.trim();
            const bookCode = document.getElementById('bookCode').value.trim();
            const category = document.getElementById('category').value;
            const borrowDate = document.getElementById('borrowDate').value;
            const dueDate = document.getElementById('dueDate').value;
            const phone = document.getElementById('phone').value.trim();
            const email = document.getElementById('email').value.trim();
            const status = document.getElementById('status').value;
            const notes = document.getElementById('notes').value;

            // Chuan bi ngay thang de so sanh
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const borrowDateObj = borrowDate ? new Date(borrowDate) : null;
            const dueDateObj = dueDate ? new Date(dueDate) : null;

            // RULE 1: Ma phieu muon
            if (!borrowId) {
                document.getElementById('borrowIdError').innerText = 'Ma phieu khong duoc de trong';
                isValid = false;
            } else if (!/^PM-\d{4}$/.test(borrowId)) {
                document.getElementById('borrowIdError').innerText = 'Ma phieu phai co dang PM-XXXX (X la chu so, VD: PM-2048)';
                isValid = false;
            } else if (!isEdit && borrows.some(b => b.borrowId === borrowId)) {
                document.getElementById('borrowIdError').innerText = 'Ma phieu da ton tai, khong duoc trung';
                isValid = false;
            }

            // RULE 2: Ho ten nguoi muon
            if (!fullName) {
                document.getElementById('fullNameError').innerText = 'Ho ten khong duoc de trong';
                isValid = false;
            } else if (fullName.length < 2 || fullName.length > 40) {
                document.getElementById('fullNameError').innerText = 'Ho ten phai tu 2 den 40 ky tu';
                isValid = false;
            } else if (!/^[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF\s]+$/.test(fullName)) {
                document.getElementById('fullNameError').innerText = 'Ho ten chi chua chu cai va khoang trang';
                isValid = false;
            }

            // RULE 3: Ma sach
            if (!bookCode) {
                document.getElementById('bookCodeError').innerText = 'Ma sach khong duoc de trong';
                isValid = false;
            } else if (!/^BK\d{5}$/.test(bookCode)) {
                document.getElementById('bookCodeError').innerText = 'Ma sach phai bat dau bang BK va theo sau la 5 chu so (VD: BK10234)';
                isValid = false;
            }

            // RULE 4: The loai sach
            if (!category) {
                document.getElementById('categoryError').innerText = 'Vui long chon the loai sach';
                isValid = false;
            }

            // RULE 5: Ngay muon
            if (!borrowDate) {
                document.getElementById('borrowDateError').innerText = 'Ngay muon khong duoc de trong';
                isValid = false;
            } else if (borrowDateObj && borrowDateObj > today) {
                document.getElementById('borrowDateError').innerText = 'Ngay muon khong duoc lon hon ngay hien tai';
                isValid = false;
            }

            // RULE 6: Han tra
            if (!dueDate) {
                document.getElementById('dueDateError').innerText = 'Han tra khong duoc de trong';
                isValid = false;
            } else if (borrowDateObj && dueDateObj) {
                // Tinh ngay toi da (ngay muon + 30 ngay)
                const maxDueDate = new Date(borrowDateObj);
                maxDueDate.setDate(maxDueDate.getDate() + 30);
                
                if (dueDateObj < borrowDateObj) {
                    document.getElementById('dueDateError').innerText = 'Han tra phai lon hon hoac bang ngay muon';
                    isValid = false;
                } else if (dueDateObj > maxDueDate) {
                    document.getElementById('dueDateError').innerText = 'Han tra khong duoc vuot qua 30 ngay ke tu ngay muon';
                    isValid = false;
                }
            }

            // RULE 7: So dien thoai
            const phoneRegex = /^(03|05|07|08|09)\d{8}$/;
            if (!phone) {
                document.getElementById('phoneError').innerText = 'So dien thoai khong duoc de trong';
                isValid = false;
            } else if (!/^\d{10}$/.test(phone)) {
                document.getElementById('phoneError').innerText = 'So dien thoai phai gom dung 10 chu so';
                isValid = false;
            } else if (!phoneRegex.test(phone)) {
                document.getElementById('phoneError').innerText = 'So dien thoai phai bat dau bang 03, 05, 07, 08 hoac 09';
                isValid = false;
            }

            // RULE 8: Email
            if (!email) {
                document.getElementById('emailError').innerText = 'Email khong duoc de trong';
                isValid = false;
            } else if (!/^[^\s@]+@([^\s@]+)$/.test(email)) {
                document.getElementById('emailError').innerText = 'Email khong dung dinh dang';
                isValid = false;
            } else if (!email.endsWith('@library.vn')) {
                document.getElementById('emailError').innerText = 'Email phai ket thuc bang @library.vn';
                isValid = false;
            }

            // RULE 9: Trang thai muon (da co gia tri mac dinh)
            if (!status) {
                document.getElementById('statusError').innerText = 'Vui long chon trang thai muon';
                isValid = false;
            }

            // RULE 10: Ghi chu
            if (notes && notes.length > 120) {
                document.getElementById('notesError').innerText = 'Ghi chu khong duoc vuot qua 120 ky tu';
                isValid = false;
            } else if (notes && containsHtmlTags(notes)) {
                document.getElementById('notesError').innerText = 'Ghi chu khong duoc chua the HTML (script, iframe, img)';
                isValid = false;
            }

            return isValid;
        }

        // ============================================
        // 4. CHUC NANG CRUD (THEM, SUA, XOA)
        // ============================================
        
        /**
         * Luu phieu muon (them moi hoac cap nhat)
         */
        function saveBorrow() {
            const isEdit = editingBorrowId !== null;
            
            // Kiem tra validation truoc khi luu
            if (!validateForm(isEdit)) {
                return;
            }

            // Thu thap du lieu tu form
            const borrowData = {
                borrowId: document.getElementById('borrowId').value.trim(),
                fullName: document.getElementById('fullName').value.trim(),
                bookCode: document.getElementById('bookCode').value.trim(),
                category: document.getElementById('category').value,
                borrowDate: document.getElementById('borrowDate').value,
                dueDate: document.getElementById('dueDate').value,
                phone: document.getElementById('phone').value.trim(),
                email: document.getElementById('email').value.trim(),
                status: document.getElementById('status').value,
                notes: document.getElementById('notes').value.trim()
            };

            if (isEdit) {
                // Che do SUA: cap nhat dung ban ghi dang duoc chon
                for (let i = 0; i < borrows.length; i++) {
                    if (borrows[i].borrowId === editingBorrowId) {
                        borrows[i] = borrowData;
                        break;
                    }
                }
            } else {
                // Che do THEM MOI: them vao cuoi mang
                borrows.push(borrowData);
            }

            // Luu vao Local Storage va cap nhat giao dien
            saveToLocalStorage();
            renderTable();
            updateStats();
            closeModal(); // Dong modal sau khi luu thanh cong
        }

        /**
         * Mo modal o che do THEM MOI
         */
        function openModal() {
            editingBorrowId = null;
            document.getElementById('modalTitle').innerText = 'Them phieu muon';
            
            // Reset form
            document.getElementById('borrowForm').reset();
            document.getElementById('borrowId').disabled = false;
            
            // Xoa cac thong bao loi cu
            const errorSpans = document.querySelectorAll('.error-message');
            for (let i = 0; i < errorSpans.length; i++) {
                errorSpans[i].innerText = '';
            }
            
            document.getElementById('modal').style.display = 'block';
        }

        /**
         * Sua phieu muon: do du lieu len form
         * @param {string} borrowId - Ma phieu can sua
         */
        function editBorrow(borrowId) {
            // Tim phieu muon can sua
            let borrow = null;
            for (let i = 0; i < borrows.length; i++) {
                if (borrows[i].borrowId === borrowId) {
                    borrow = borrows[i];
                    break;
                }
            }
            if (!borrow) return;

            editingBorrowId = borrowId;
            document.getElementById('modalTitle').innerText = 'Sua phieu muon';
            
            // Do du lieu tu phieu muon len form
            document.getElementById('borrowId').value = borrow.borrowId;
            document.getElementById('borrowId').disabled = true; // Khong cho sua ma phieu
            document.getElementById('fullName').value = borrow.fullName;
            document.getElementById('bookCode').value = borrow.bookCode;
            document.getElementById('category').value = borrow.category;
            document.getElementById('borrowDate').value = borrow.borrowDate;
            document.getElementById('dueDate').value = borrow.dueDate;
            document.getElementById('phone').value = borrow.phone;
            document.getElementById('email').value = borrow.email;
            document.getElementById('status').value = borrow.status;
            document.getElementById('notes').value = borrow.notes || '';
            
            // Xoa cac thong bao loi cu
            const errorSpans = document.querySelectorAll('.error-message');
            for (let i = 0; i < errorSpans.length; i++) {
                errorSpans[i].innerText = '';
            }
            
            // Hien thi modal
            document.getElementById('modal').style.display = 'block';
        }

        /**
         * Xoa phieu muon (co hop thoai xac nhan)
         * @param {string} borrowId - Ma phieu can xoa
         */
        function deleteBorrow(borrowId) {
            // Hien thi hop thoai xac nhan truoc khi xoa (theo yeu cau de bai)
            const confirmResult = confirm('Ban co chac chan muon xoa phieu muon ' + borrowId + ' khong?');
            if (confirmResult) {
                // Loc bo phieu muon can xoa
                const newBorrows = [];
                for (let i = 0; i < borrows.length; i++) {
                    if (borrows[i].borrowId !== borrowId) {
                        newBorrows.push(borrows[i]);
                    }
                }
                borrows = newBorrows;
                
                saveToLocalStorage();
                renderTable();
                updateStats();
            }
        }

        /**
         * Dong modal popup
         */
        function closeModal() {
            document.getElementById('modal').style.display = 'none';
            editingBorrowId = null;
        }

        /**
         * Dong modal khi click ra ngoai vung modal-content
         */
        window.onclick = function(event) {
            const modal = document.getElementById('modal');
            if (event.target === modal) {
                closeModal();
            }
        }

        // ============================================
        // 5. KHOI CHAY UNG DUNG
        // ============================================
        init();
