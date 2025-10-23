// 应用状态管理
class AppState {
    constructor() {
        this.records = this.loadRecords();
        this.budget = this.loadBudget();
        this.selectedCategory = '';
        this.selectedMood = '';
    }

    // 本地存储相关方法
    loadRecords() {
        const stored = localStorage.getItem('expenseRecords');
        return stored ? JSON.parse(stored) : [];
    }

    saveRecords() {
        localStorage.setItem('expenseRecords', JSON.stringify(this.records));
    }

    loadBudget() {
        const stored = localStorage.getItem('budget');
        return stored ? JSON.parse(stored) : { total: 5000, categories: {} };
    }

    saveBudget() {
        localStorage.setItem('budget', JSON.stringify(this.budget));
    }

    // 添加新记录
    addRecord(record) {
        const newRecord = {
            id: Date.now().toString(),
            amount: parseFloat(record.amount),
            category: record.category,
            note: record.note || '',
            mood: record.mood || '',
            photo: record.photo || '',
            date: new Date().toISOString(),
            timestamp: Date.now()
        };
        
        this.records.unshift(newRecord);
        this.saveRecords();
        this.updateUI();
        this.showToast('✅ 记录已保存');
    }

    // 删除记录
    deleteRecord(id) {
        this.records = this.records.filter(record => record.id !== id);
        this.saveRecords();
        this.updateUI();
        this.showToast('🗑️ 记录已删除');
    }

    // 获取今日支出
    getTodayExpense() {
        const today = new Date().toDateString();
        return this.records
            .filter(record => new Date(record.date).toDateString() === today)
            .reduce((sum, record) => sum + record.amount, 0);
    }

    // 获取本月支出
    getMonthExpense() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return this.records
            .filter(record => new Date(record.date) >= startOfMonth)
            .reduce((sum, record) => sum + record.amount, 0);
    }

    // 获取剩余预算
    getRemainingBudget() {
        const monthExpense = this.getMonthExpense();
        return Math.max(0, this.budget.total - monthExpense);
    }

    // 按分类统计
    getCategoryStats() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthRecords = this.records.filter(record => new Date(record.date) >= startOfMonth);
        
        const stats = {};
        monthRecords.forEach(record => {
            stats[record.category] = (stats[record.category] || 0) + record.amount;
        });
        
        return stats;
    }

    // 获取趋势数据
    getTrendData(days = 7) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);
        
        const trendData = [];
        for (let i = 0; i < days; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            const dateStr = date.toDateString();
            
            const dayExpense = this.records
                .filter(record => new Date(record.date).toDateString() === dateStr)
                .reduce((sum, record) => sum + record.amount, 0);
            
            trendData.push({
                date: date.toISOString().split('T')[0],
                amount: dayExpense
            });
        }
        
        return trendData;
    }
}

// 应用主类
class ExpenseApp {
    constructor() {
        this.state = new AppState();
        this.initializeApp();
    }

    initializeApp() {
        this.setupEventListeners();
        this.updateUI();
        this.updateDateDisplay();
    }

    setupEventListeners() {
        // 快速记账按钮
        document.getElementById('quickRecordBtn').addEventListener('click', () => {
            this.openRecordModal();
        });

        // 预算按钮
        document.getElementById('budgetBtn').addEventListener('click', () => {
            this.openBudgetModal();
        });

        // 图表按钮
        document.getElementById('chartBtn').addEventListener('click', () => {
            this.openChartModal();
        });

        // 弹窗关闭
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeRecordModal();
        });

        document.getElementById('closeChartModal').addEventListener('click', () => {
            this.closeChartModal();
        });

        document.getElementById('closeBudgetModal').addEventListener('click', () => {
            this.closeBudgetModal();
        });

        // 分类选择
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectCategory(e.target.closest('.category-btn'));
            });
        });

        // 心情选择
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectMood(e.target.closest('.mood-btn'));
            });
        });

        // 照片上传
        document.getElementById('photoBtn').addEventListener('click', () => {
            document.getElementById('photo').click();
        });

        document.getElementById('photo').addEventListener('change', (e) => {
            this.handlePhotoUpload(e);
        });

        document.getElementById('removePhoto').addEventListener('click', () => {
            this.removePhoto();
        });

        // 表单提交
        document.getElementById('recordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitRecord();
        });

        // 分类筛选
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.filterRecords(e.target.value);
        });

        // 图表标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchChart(e.target.dataset.chart);
            });
        });

        // 预算保存
        document.getElementById('saveBudgetBtn').addEventListener('click', () => {
            this.saveBudget();
        });

        // 吐槽弹窗
        document.getElementById('closeComplaintBtn').addEventListener('click', () => {
            this.closeComplaintModal();
        });

        document.getElementById('againBtn').addEventListener('click', () => {
            this.generateComplaint();
        });

        // 点击弹窗外部关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            });
        });
    }

    openRecordModal() {
        document.getElementById('recordModal').classList.add('show');
        document.getElementById('amount').focus();
    }

    closeRecordModal() {
        document.getElementById('recordModal').classList.remove('show');
        this.resetForm();
    }

    openChartModal() {
        document.getElementById('chartModal').classList.add('show');
        this.renderCharts();
    }

    closeChartModal() {
        document.getElementById('chartModal').classList.remove('show');
    }

    openBudgetModal() {
        document.getElementById('budgetModal').classList.add('show');
        this.loadBudgetData();
    }

    closeBudgetModal() {
        document.getElementById('budgetModal').classList.remove('show');
    }

    selectCategory(btn) {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.state.selectedCategory = btn.dataset.category;
    }

    selectMood(btn) {
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.state.selectedMood = btn.dataset.mood;
    }

    handlePhotoUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                document.getElementById('previewImg').src = e.target.result;
                document.getElementById('photoPreview').style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    }

    removePhoto() {
        document.getElementById('photo').value = '';
        document.getElementById('photoPreview').style.display = 'none';
    }

    submitRecord() {
        const amount = document.getElementById('amount').value;
        const note = document.getElementById('note').value;
        const photoFile = document.getElementById('photo').files[0];
        
        if (!amount || !this.state.selectedCategory) {
            this.showToast('请填写金额并选择分类', 'error');
            return;
        }

        let photoData = '';
        if (photoFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                photoData = e.target.result;
                this.saveRecord(amount, note, photoData);
            };
            reader.readAsDataURL(photoFile);
        } else {
            this.saveRecord(amount, note, photoData);
        }
    }

    saveRecord(amount, note, photo) {
        const record = {
            amount: parseFloat(amount),
            category: this.state.selectedCategory,
            note: note,
            mood: this.state.selectedMood,
            photo: photo
        };

        this.state.addRecord(record);
        this.closeRecordModal();
        
        // 显示吐槽弹窗
        setTimeout(() => {
            this.showComplaintModal(record);
        }, 500);
    }

    resetForm() {
        document.getElementById('recordForm').reset();
        document.querySelectorAll('.category-btn, .mood-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        document.getElementById('photoPreview').style.display = 'none';
        this.state.selectedCategory = '';
        this.state.selectedMood = '';
    }

    updateUI() {
        this.updateOverview();
        this.updateTimeline();
    }

    updateOverview() {
        const todayAmount = this.state.getTodayExpense();
        const monthAmount = this.state.getMonthExpense();
        const remainingBudget = this.state.getRemainingBudget();

        document.getElementById('todayAmount').textContent = todayAmount.toFixed(2);
        document.getElementById('monthAmount').textContent = `¥${monthAmount.toFixed(2)}`;
        document.getElementById('remainingBudget').textContent = `¥${remainingBudget.toFixed(2)}`;

        // 预算提醒
        if (remainingBudget < 500 && remainingBudget > 0) {
            document.getElementById('remainingBudget').style.color = '#f56565';
        } else if (remainingBudget <= 0) {
            document.getElementById('remainingBudget').style.color = '#e53e3e';
            this.showToast('⚠️ 预算已超支！', 'warning');
        }
    }

    updateTimeline() {
        const timeline = document.getElementById('timeline');
        const filteredRecords = this.getFilteredRecords();

        if (filteredRecords.length === 0) {
            timeline.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <h3>还没有记录</h3>
                    <p>点击"快速记账"开始记录你的消费吧！</p>
                </div>
            `;
            return;
        }

        timeline.innerHTML = filteredRecords.map(record => this.createRecordCard(record)).join('');
    }

    getFilteredRecords() {
        const filter = document.getElementById('categoryFilter').value;
        return this.state.records.filter(record => 
            !filter || record.category === filter
        );
    }

    createRecordCard(record) {
        const date = new Date(record.date);
        const timeStr = date.toLocaleString('zh-CN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const moodIcon = {
            '开心': 'fas fa-smile',
            '一般': 'fas fa-meh',
            '后悔': 'fas fa-frown'
        }[record.mood] || '';

        return `
            <div class="record-card" data-id="${record.id}">
                <div class="record-header">
                    <div class="record-amount">¥${record.amount.toFixed(2)}</div>
                    <div class="record-time">${timeStr}</div>
                </div>
                <div class="record-category">
                    <i class="fas fa-${this.getCategoryIcon(record.category)}"></i>
                    ${record.category}
                </div>
                ${record.note ? `<div class="record-note">${record.note}</div>` : ''}
                ${record.mood ? `<div class="record-mood"><i class="${moodIcon}"></i> ${record.mood}</div>` : ''}
                ${record.photo ? `<img src="${record.photo}" alt="消费照片" class="record-photo">` : ''}
            </div>
        `;
    }

    getCategoryIcon(category) {
        const icons = {
            '餐饮': 'utensils',
            '购物': 'shopping-bag',
            '娱乐': 'gamepad',
            '交通': 'car',
            '其他': 'ellipsis-h'
        };
        return icons[category] || 'ellipsis-h';
    }

    filterRecords(category) {
        this.updateTimeline();
    }

    updateDateDisplay() {
        const today = new Date();
        const dateStr = today.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
        document.getElementById('todayDate').textContent = dateStr;
    }

    renderCharts() {
        this.renderPieChart();
        this.renderLineChart();
    }

    renderPieChart() {
        const ctx = document.getElementById('pieChart').getContext('2d');
        const stats = this.state.getCategoryStats();
        
        const labels = Object.keys(stats);
        const data = Object.values(stats);
        const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    renderLineChart() {
        const ctx = document.getElementById('lineChart').getContext('2d');
        const trendData = this.state.getTrendData(7);
        
        const labels = trendData.map(item => {
            const date = new Date(item.date);
            return `${date.getMonth() + 1}/${date.getDate()}`;
        });
        const data = trendData.map(item => item.amount);

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: '每日支出',
                    data: data,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#e2e8f0'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    switchChart(chartType) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-chart="${chartType}"]`).classList.add('active');

        if (chartType === 'pie') {
            document.getElementById('pieChart').style.display = 'block';
            document.getElementById('lineChart').style.display = 'none';
        } else {
            document.getElementById('pieChart').style.display = 'none';
            document.getElementById('lineChart').style.display = 'block';
        }
    }

    loadBudgetData() {
        // 加载总预算
        document.getElementById('totalBudget').value = this.state.budget.total;
        
        // 更新预算进度
        this.updateBudgetProgress();
        
        // 生成分类预算列表
        this.generateCategoryBudgetList();
    }

    generateCategoryBudgetList() {
        const categories = ['餐饮', '购物', '娱乐', '交通', '其他'];
        const categoryBudgetList = document.getElementById('categoryBudgetList');
        
        categoryBudgetList.innerHTML = categories.map(category => {
            const currentBudget = this.state.budget.categories[category] || 0;
            const usedAmount = this.getCategoryUsedAmount(category);
            
            return `
                <div class="category-budget-item">
                    <div class="category-budget-info">
                        <i class="fas fa-${this.getCategoryIcon(category)}"></i>
                        <span>${category}</span>
                    </div>
                    <div class="category-budget-input">
                        <input type="number" 
                               value="${currentBudget}" 
                               data-category="${category}"
                               min="0" 
                               placeholder="0">
                    </div>
                </div>
            `;
        }).join('');
    }

    getCategoryUsedAmount(category) {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return this.state.records
            .filter(record => 
                record.category === category && 
                new Date(record.date) >= startOfMonth
            )
            .reduce((sum, record) => sum + record.amount, 0);
    }

    updateBudgetProgress() {
        const totalBudget = this.state.budget.total;
        const usedAmount = this.state.getMonthExpense();
        const progress = totalBudget > 0 ? (usedAmount / totalBudget) * 100 : 0;
        
        document.getElementById('budgetProgress').style.width = `${Math.min(progress, 100)}%`;
        document.getElementById('budgetUsed').textContent = `¥${usedAmount.toFixed(2)}`;
        document.getElementById('budgetTotal').textContent = `¥${totalBudget.toFixed(2)}`;
        
        // 根据使用情况改变颜色
        const progressFill = document.getElementById('budgetProgress');
        if (progress >= 100) {
            progressFill.style.background = 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)';
        } else if (progress >= 80) {
            progressFill.style.background = 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)';
        } else {
            progressFill.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    }

    saveBudget() {
        const totalBudget = parseFloat(document.getElementById('totalBudget').value) || 0;
        
        // 更新总预算
        this.state.budget.total = totalBudget;
        
        // 更新分类预算
        const categoryInputs = document.querySelectorAll('.category-budget-input input');
        categoryInputs.forEach(input => {
            const category = input.dataset.category;
            const amount = parseFloat(input.value) || 0;
            this.state.budget.categories[category] = amount;
        });
        
        this.state.saveBudget();
        this.updateUI();
        this.showToast('💰 预算设置已保存');
        this.closeBudgetModal();
    }

    // 吐槽弹窗相关方法
    showComplaintModal(record) {
        document.getElementById('complaintModal').classList.add('show');
        this.currentRecord = record;
        this.generateComplaint();
    }

    closeComplaintModal() {
        document.getElementById('complaintModal').classList.remove('show');
    }

    async generateComplaint() {
        const messageElement = document.getElementById('complaintMessage');
        messageElement.textContent = '正在生成吐槽中...';
        messageElement.classList.add('typing');

        try {
            const complaint = await this.getComplaintFromAPI(this.currentRecord);
            this.displayComplaint(complaint);
        } catch (error) {
            console.error('生成吐槽失败:', error);
            this.displayFallbackComplaint();
        }
    }

    async getComplaintFromAPI(record) {
        const apiKey = 'sk-ed1f4d34464a4ca593fe538e45a6594f';
        const category = record.category;
        const amount = record.amount;
        const mood = record.mood;

        const prompt = `请为一次${category}消费生成一句带点诗意、调侃的吐槽文案。消费金额：${amount}元，心情：${mood}。要求：
1. 语言幽默风趣，带点诗意
2. 针对${category}分类的特点
3. 长度控制在20字以内
4. 语调轻松调侃，不要过于负面
5. 可以适当使用emoji

请直接返回文案，不要其他解释。`;

        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 100,
                temperature: 0.8
            })
        });

        if (!response.ok) {
            throw new Error(`API请求失败: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content.trim();
    }

    displayComplaint(complaint) {
        const messageElement = document.getElementById('complaintMessage');
        messageElement.classList.remove('typing');
        messageElement.textContent = complaint;
        
        // 添加打字机效果
        this.typewriterEffect(messageElement, complaint);
    }

    typewriterEffect(element, text) {
        element.textContent = '';
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
            }
        }, 100);
    }

    displayFallbackComplaint() {
        const fallbackComplaints = {
            '餐饮': [
                '🍜 又为美食买单了，钱包在哭泣',
                '🥘 舌尖上的快乐，钱包上的痛苦',
                '🍔 美食当前，理智全无',
                '🍰 甜品的诱惑，钱包的噩梦'
            ],
            '购物': [
                '🛍️ 购物车满了，钱包空了',
                '👗 新衣服到手，旧钱包哭泣',
                '🛒 买买买的快乐，钱包的忧伤',
                '💄 美丽无价，钱包有价'
            ],
            '娱乐': [
                '🎮 游戏人生，钱包游戏',
                '🎬 电影票在手，钱包在颤抖',
                '🎵 音乐治愈心灵，钱包需要治愈',
                '🎪 娱乐至上，钱包至下'
            ],
            '交通': [
                '🚗 车轮滚滚，钱包滚滚',
                '🚌 出行便利，钱包便利',
                '🚕 出租车费，钱包费',
                '🚇 地铁出行，钱包出行'
            ],
            '其他': [
                '💸 花钱如流水，钱包如干涸',
                '💰 金钱如粪土，钱包如粪坑',
                '💳 刷卡一时爽，还款火葬场',
                '📱 手机在手，钱包没有'
            ]
        };

        const category = this.currentRecord.category;
        const complaints = fallbackComplaints[category] || fallbackComplaints['其他'];
        const randomComplaint = complaints[Math.floor(Math.random() * complaints.length)];
        
        this.displayComplaint(randomComplaint);
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        
        toastMessage.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new ExpenseApp();
});
