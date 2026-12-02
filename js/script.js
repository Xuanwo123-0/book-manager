  // 1. 数据初始化与本地存储
        const defaultBooks = [
            { id: 1, name: "Python编程从入门到实践", author: "Eric Matthes", category: "tech", status: "available" },
            { id: 2, name: "活着", author: "余华", category: "literature", status: "borrowed" },
            { id: 3, name: "明朝那些事儿", author: "当年明月", category: "history", status: "available" },
            { id: 4, name: "深入理解计算机系统", author: "Randal E.Bryant", category: "tech", status: "borrowed" }
        ];

        // 从本地存储读取，如果没有则用默认数据
        let books = JSON.parse(localStorage.getItem('myBooks')) || defaultBooks;

        // DOM 元素获取
        const searchInput = document.getElementById("searchInput");
        const categoryFilter = document.getElementById("categoryFilter");
        const statusFilter = document.getElementById("statusFilter");
        const bookList = document.getElementById("bookList");
        const toast = document.getElementById("toast");

        // 2. 工具函数：分类对应的颜色和图标
        function getCategoryStyles(category) {
            const styles = {
                tech: { icon: "💻", bg: "linear-gradient(135deg, #e0e7ff, #c7d2fe)" },
                literature: { icon: "📖", bg: "linear-gradient(135deg, #fce7f3, #fbcfe8)" },
                history: { icon: "🏛️", bg: "linear-gradient(135deg, #fef3c7, #fde68a)" },
                other: { icon: "📚", bg: "linear-gradient(135deg, #e5e7eb, #d1d5db)" }
            };
            return styles[category] || styles.other;
        }

        // 提示框封装
        let toastTimer;
        function showToast(msg, isError = false) {
            toast.textContent = msg;
            toast.className = isError ? "show error" : "show";
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => { toast.className = ""; }, 2000);
        }

        // 保存数据到本地
        function saveData() {
            localStorage.setItem('myBooks', JSON.stringify(books));
        }

        // 3. 渲染核心逻辑
        function render() {
            const keyword = searchInput.value.trim().toLowerCase();
            const catFilter = categoryFilter.value;
            const statFilter = statusFilter.value;

            // 过滤数据
            const filteredBooks = books.filter(book => {
                const matchKeyword = book.name.toLowerCase().includes(keyword) || book.author.toLowerCase().includes(keyword);
                const matchCategory = catFilter === "all" || book.category === catFilter;
                const matchStatus = statFilter === "all" || book.status === statFilter;
                return matchKeyword && matchCategory && matchStatus;
            });

            // 更新统计数字
            document.getElementById("totalCount").textContent = books.length;
            document.getElementById("availableCount").textContent = books.filter(b => b.status === "available").length;
            document.getElementById("borrowedCount").textContent = books.filter(b => b.status === "borrowed").length;

            // 渲染列表
            if (filteredBooks.length === 0) {
                bookList.innerHTML = '<div class="empty">没有找到符合条件的图书 📭</div>';
                return;
            }

            bookList.innerHTML = filteredBooks.map(book => {
                const isAvailable = book.status === "available";
                const catStyle = getCategoryStyles(book.category);

                return `
          <div class="book-card">
            <div class="book-header">
              <div class="book-cover" style="background: ${catStyle.bg}">
                ${catStyle.icon}
              </div>
              <div class="book-info">
                <h3>${book.name}</h3>
                <p>作者: ${book.author}</p>
              </div>
            </div>
            
            <div class="book-meta">
              <span class="tag">${book.category === 'tech' ? '技术' : book.category === 'literature' ? '文学' : book.category === 'history' ? '历史' : '其他'}</span>
              <span class="tag ${isAvailable ? "available" : "borrowed"}">
                ${isAvailable ? "可借阅" : "已借出"}
              </span>
            </div>
            
            <div class="actions">
              <button class="${isAvailable ? 'btn-outline' : 'btn-primary'}" onclick="toggleStatus(${book.id})">
                ${isAvailable ? "借出" : "归还"}
              </button>
              <button class="btn-danger" onclick="removeBook(${book.id})">删除</button>
            </div>
          </div>
        `;
            }).join("");
        }

        // 4. 交互事件
        function addBook() {
            const name = document.getElementById("bookName").value.trim();
            const author = document.getElementById("bookAuthor").value.trim();
            const category = document.getElementById("bookCategory").value;
            const status = document.getElementById("bookStatus").value;

            if (!name || !author) {
                showToast("请填写完整的书名和作者", true);
                return;
            }

            books.unshift({ // 新书放在最前面
                id: Date.now(),
                name,
                author,
                category,
                status
            });

            // 清空表单
            document.getElementById("bookName").value = "";
            document.getElementById("bookAuthor").value = "";

            saveData();
            render();
            showToast("图书添加成功！");
        }

        function toggleStatus(id) {
            const book = books.find(b => b.id === id);
            if (!book) return;
            book.status = book.status === "available" ? "borrowed" : "available";

            saveData();
            render();
            showToast(book.status === "available" ? "已标记为归还" : "已标记为借出");
        }

        function removeBook(id) {
            if (!confirm("确定要删除这本书吗？")) return;
            books = books.filter(b => b.id !== id);

            saveData();
            render();
            showToast("已删除图书");
        }

        // 绑定事件
        document.getElementById("addBtn").addEventListener("click", addBook);
        searchInput.addEventListener("input", render);
        categoryFilter.addEventListener("change", render);
        statusFilter.addEventListener("change", render);

        // 5. 夜间模式切换逻辑
        const themeToggle = document.getElementById("themeToggle");
        const currentTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        themeToggle.textContent = currentTheme === 'dark' ? '☀️ 日间模式' : '🌙 夜间模式';

        themeToggle.addEventListener("click", () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const newTheme = isDark ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggle.textContent = newTheme === 'dark' ? '☀️ 日间模式' : '🌙 夜间模式';
        });

        // 初始渲染
        render();