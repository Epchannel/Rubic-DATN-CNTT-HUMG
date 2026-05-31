/**
 * Main Application Logic
 * Handles UI rendering, scoring, and interactions
 */

const App = {
  // State
  students: [], // List of loaded students
  currentStudentIndex: -1, // Index of currently selected student
  scores: {},
  studentInfo: {
    hoiDong: '',
    hoTen: '',
    mssv: '',
    deTai: '',
  },

  /**
   * Initialize the application
   */
  init() {
    this.initTheme();
    this.renderRubricTable();
    this.bindEvents();
    this.updateTotalScore();
  },

  // ==================== Theme ====================

  initTheme() {
    const saved = localStorage.getItem('rubric-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    this.updateThemeIcon(theme);
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('rubric-theme', next);
    this.updateThemeIcon(next);
  },

  updateThemeIcon(theme) {
    const thumb = document.querySelector('.theme-toggle-thumb');
    if (thumb) {
      thumb.textContent = theme === 'dark' ? '🌙' : '☀️';
    }
  },

  // ==================== Render Rubric Table ====================

  renderRubricTable() {
    const tbody = document.getElementById('rubric-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    RUBRIC_DATA.criteria.forEach(criterion => {
      const tr = document.createElement('tr');
      tr.id = `criterion-row-${criterion.id}`;

      // Criterion name
      tr.innerHTML = `
        <td class="criterion-name">${criterion.name}</td>
        <td class="criterion-desc level-cell" data-level="fail" data-criterion="${criterion.id}"
            title="Click để chọn mức Không đạt">${criterion.levels.fail}</td>
        <td class="criterion-desc level-cell" data-level="pass" data-criterion="${criterion.id}"
            title="Click để chọn mức Đạt">${criterion.levels.pass}</td>
        <td class="criterion-desc level-cell" data-level="good" data-criterion="${criterion.id}"
            title="Click để chọn mức Khá">${criterion.levels.good}</td>
        <td class="criterion-desc level-cell" data-level="excellent" data-criterion="${criterion.id}"
            title="Click để chọn mức Tốt/Xuất sắc">${criterion.levels.excellent}</td>
        <td class="score-input-cell">
          <input type="number" class="score-input" id="score-${criterion.id}"
                 min="0" max="10" step="0.5" placeholder="0"
                 data-criterion="${criterion.id}"
                 aria-label="Điểm tiêu chí ${criterion.id}">
        </td>
        <td class="weight-cell">${criterion.weight}</td>
        <td class="weighted-score-cell" id="weighted-${criterion.id}">0</td>
      `;

      tbody.appendChild(tr);
    });
  },

  // ==================== Event Binding ====================

  bindEvents() {
    // Parse button
    const parseBtn = document.getElementById('btn-parse');
    if (parseBtn) {
      parseBtn.addEventListener('click', () => this.handleParse());
    }

    // Clear button
    const clearBtn = document.getElementById('btn-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.handleClear());
    }

    // Export button
    const exportBtn = document.getElementById('btn-export');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.handleExport());
    }

    // Export all button
    const exportAllBtn = document.getElementById('btn-export-all');
    if (exportAllBtn) {
      exportAllBtn.addEventListener('click', () => this.handleExportAll());
    }

    // Student list clicks - event delegation
    const studentListContainer = document.getElementById('student-list-container');
    if (studentListContainer) {
      studentListContainer.addEventListener('click', (e) => {
        const item = e.target.closest('.student-item');
        if (item) {
          const index = parseInt(item.dataset.index);
          this.selectStudent(index);
        }
      });
    }

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // Score inputs - event delegation
    const tbody = document.getElementById('rubric-tbody');
    if (tbody) {
      // Score input changes
      tbody.addEventListener('input', (e) => {
        if (e.target.classList.contains('score-input')) {
          this.handleScoreInput(e.target);
        }
      });

      // Level cell clicks
      tbody.addEventListener('click', (e) => {
        const levelCell = e.target.closest('.level-cell');
        if (levelCell) {
          this.handleLevelClick(levelCell);
        }
      });
    }

    // Student info inputs
    const infoFields = ['input-hoidong', 'input-hoten', 'input-mssv', 'input-detai'];
    infoFields.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => this.syncStudentInfo());
      }
    });

    // Raw text - paste event for auto-parse
    const rawTextArea = document.getElementById('raw-text');
    if (rawTextArea) {
      rawTextArea.addEventListener('paste', () => {
        // Delay to let paste complete
        setTimeout(() => this.handleParse(), 100);
      });
    }

    // Reset scores button
    const resetBtn = document.getElementById('btn-reset-scores');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.handleResetScores());
    }
  },

  // ==================== Parse Raw Text ====================

  handleParse() {
    const rawText = document.getElementById('raw-text')?.value || '';
    if (!rawText.trim()) {
      this.showToast('Vui lòng nhập nội dung raw text', 'error');
      return;
    }

    const parsedStudents = Parser.parseMultiple(rawText);

    if (parsedStudents.length === 0) {
      this.showToast('Không tìm thấy thông tin sinh viên phù hợp', 'error');
      return;
    }

    // Initialize scores and total score for parsed students
    this.students = parsedStudents.map(student => ({
      ...student,
      scores: student.scores || {},
      totalScore: student.totalScore || 0,
      gradeKey: student.gradeKey || 'fail'
    }));

    // Show student list card
    const listCard = document.getElementById('student-list-card');
    if (listCard) listCard.style.display = 'block';

    const countEl = document.getElementById('student-count');
    if (countEl) countEl.textContent = this.students.length;

    // Reset current student index
    this.currentStudentIndex = -1;

    // Render list
    this.renderStudentList();

    // Select the first student
    this.selectStudent(0);

    this.showToast(`Đã tải ${this.students.length} sinh viên`, 'success');
  },

  showParsePreview(summary) {
    const preview = document.getElementById('parse-preview');
    if (!preview) return;

    preview.innerHTML = summary.map(item => `
      <div class="parse-item">
        <span class="parse-label">${item.label}</span>
        <span class="parse-value">${item.found ? item.value : '—'}</span>
        <span class="parse-status ${item.found ? 'found' : 'missing'}">
          ${item.found ? '✓' : '✗'}
        </span>
      </div>
    `).join('');

    preview.classList.add('active');
  },

  fillStudentInfo(data) {
    const fields = {
      'input-hoidong': data.hoiDong,
      'input-hoten': data.hoTen,
      'input-mssv': data.mssv,
      'input-detai': data.deTai,
    };

    Object.entries(fields).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = value || '';
        el.classList.add('auto-filled');
        setTimeout(() => el.classList.remove('auto-filled'), 1500);
      }
    });

    this.syncStudentInfo();
  },

  syncStudentInfo() {
    this.studentInfo = {
      hoiDong: document.getElementById('input-hoidong')?.value || '',
      hoTen: document.getElementById('input-hoten')?.value || '',
      mssv: document.getElementById('input-mssv')?.value || '',
      deTai: document.getElementById('input-detai')?.value || '',
    };

    // Save to list if we are currently editing an active student
    if (this.currentStudentIndex >= 0 && this.currentStudentIndex < this.students.length) {
      const student = this.students[this.currentStudentIndex];
      student.hoiDong = this.studentInfo.hoiDong;
      student.hoTen = this.studentInfo.hoTen;
      student.mssv = this.studentInfo.mssv;
      student.deTai = this.studentInfo.deTai;

      // Update the student item in the list directly
      const activeItem = document.querySelector(`.student-item[data-index="${this.currentStudentIndex}"]`);
      if (activeItem) {
        const nameEl = activeItem.querySelector('.student-item-name');
        const mssvEl = activeItem.querySelector('.student-item-mssv');
        const deTaiEl = activeItem.querySelector('.student-item-detai');
        if (nameEl) nameEl.textContent = student.hoTen || 'Chưa rõ';
        if (mssvEl) mssvEl.textContent = student.mssv || '—';
        if (deTaiEl) deTaiEl.textContent = student.deTai || '—';
      }
    }
  },

  // ==================== Student List Management ====================

  renderStudentList() {
    const container = document.getElementById('student-list-container');
    if (!container) return;

    container.innerHTML = this.students.map((student, index) => {
      const gradeInfo = getGradeInfo(student.totalScore || 0);
      const activeClass = index === this.currentStudentIndex ? 'active' : '';
      
      const isGraded = Object.keys(student.scores || {}).length > 0;
      const badgeText = isGraded ? `${student.totalScore.toFixed(1)} - ${gradeInfo.label}` : 'Chưa chấm';
      const badgeClass = isGraded ? `badge-${gradeInfo.key}` : 'badge-fail';

      return `
        <div class="student-item ${activeClass}" data-index="${index}">
          <div class="student-item-header">
            <span class="student-item-name" title="${student.hoTen || 'Chưa rõ'}">${student.hoTen || 'Chưa rõ'}</span>
            <span class="student-item-badge ${badgeClass}">${badgeText}</span>
          </div>
          <div class="student-item-mssv">${student.mssv || '—'}</div>
          <div class="student-item-detai" title="${student.deTai || ''}">${student.deTai || '—'}</div>
        </div>
      `;
    }).join('');
  },

  saveCurrentStudentState() {
    if (this.currentStudentIndex >= 0 && this.currentStudentIndex < this.students.length) {
      const student = this.students[this.currentStudentIndex];
      student.hoiDong = this.studentInfo.hoiDong;
      student.hoTen = this.studentInfo.hoTen;
      student.mssv = this.studentInfo.mssv;
      student.deTai = this.studentInfo.deTai;
      student.scores = { ...this.scores };
      
      let total = 0;
      Object.values(this.scores).forEach(s => {
        total += s.weightedScore || 0;
      });
      student.totalScore = Math.round(total * 100) / 100;
    }
  },

  selectStudent(index) {
    if (index < 0 || index >= this.students.length) return;

    // Save state of current student first
    this.saveCurrentStudentState();

    this.currentStudentIndex = index;
    const student = this.students[index];

    // Load active state
    this.studentInfo = {
      hoiDong: student.hoiDong || '',
      hoTen: student.hoTen || '',
      mssv: student.mssv || '',
      deTai: student.deTai || '',
    };
    this.scores = student.scores || {};

    // Update DOM inputs for student info
    const fields = {
      'input-hoidong': this.studentInfo.hoiDong,
      'input-hoten': this.studentInfo.hoTen,
      'input-mssv': this.studentInfo.mssv,
      'input-detai': this.studentInfo.deTai,
    };

    Object.entries(fields).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = value || '';
      }
    });

    // Update parse preview
    const summary = Parser.getSummary(this.studentInfo);
    this.showParsePreview(summary);

    // Update Rubric Table scores in DOM
    RUBRIC_DATA.criteria.forEach(criterion => {
      const input = document.getElementById(`score-${criterion.id}`);
      const weightedCell = document.getElementById(`weighted-${criterion.id}`);
      
      const scoreObj = this.scores[criterion.id];
      if (input) {
        if (scoreObj && typeof scoreObj.score === 'number') {
          input.value = scoreObj.score;
          input.className = 'score-input ' + getScoreColorClass(scoreObj.score);
          this.highlightLevel(criterion.id, scoreObj.score);
        } else {
          input.value = '';
          input.className = 'score-input';
          // Clear highlight
          const row = document.getElementById(`criterion-row-${criterion.id}`);
          if (row) {
            row.querySelectorAll('.level-cell').forEach(cell => {
              cell.className = 'criterion-desc level-cell';
            });
          }
        }
      }

      if (weightedCell) {
        weightedCell.textContent = scoreObj ? (scoreObj.weightedScore || 0) : '0';
      }
    });

    // Update total score display
    this.updateTotalScore();

    // Update active item styling in DOM
    const items = document.querySelectorAll('.student-item');
    items.forEach((item, idx) => {
      if (idx === index) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  },

  // ==================== Scoring ====================

  handleScoreInput(input) {
    const criterionId = parseInt(input.dataset.criterion);
    let score = parseFloat(input.value);

    // Validate
    if (isNaN(score)) score = 0;
    if (score < 0) { score = 0; input.value = 0; }
    if (score > 10) { score = 10; input.value = 10; }

    // Find criterion
    const criterion = RUBRIC_DATA.criteria.find(c => c.id === criterionId);
    if (!criterion) return;

    // Calculate weighted score
    const weightedScore = Math.round((score * criterion.weight / 100) * 100) / 100;

    // Update state
    this.scores[criterionId] = { score, weight: criterion.weight, weightedScore };

    // Update UI
    const weightedCell = document.getElementById(`weighted-${criterionId}`);
    if (weightedCell) {
      weightedCell.textContent = weightedScore;
      weightedCell.style.transition = 'all 0.3s ease';
    }

    // Color the input
    input.className = 'score-input ' + getScoreColorClass(score);

    // Highlight the matching level cell
    this.highlightLevel(criterionId, score);

    // Update total
    this.updateTotalScore();
  },

  handleLevelClick(cell) {
    const criterionId = parseInt(cell.dataset.criterion);
    const level = cell.dataset.level;

    // Map level to a default score
    const levelScores = { fail: 3, pass: 5.5, good: 7.5, excellent: 9.5 };
    const score = levelScores[level];

    // Set the score input
    const input = document.getElementById(`score-${criterionId}`);
    if (input) {
      input.value = score;
      this.handleScoreInput(input);
    }
  },

  highlightLevel(criterionId, score) {
    // Remove all highlights for this criterion
    const row = document.getElementById(`criterion-row-${criterionId}`);
    if (!row) return;

    row.querySelectorAll('.level-cell').forEach(cell => {
      cell.classList.remove('selected-fail', 'selected-pass', 'selected-good', 'selected-excellent');
    });

    // Determine which level to highlight
    let level;
    if (score < 5) level = 'fail';
    else if (score < 7) level = 'pass';
    else if (score < 9) level = 'good';
    else level = 'excellent';

    const targetCell = row.querySelector(`.level-cell[data-level="${level}"]`);
    if (targetCell) {
      targetCell.classList.add(`selected-${level}`);
    }
  },

  updateTotalScore() {
    let total = 0;
    Object.values(this.scores).forEach(s => {
      total += s.weightedScore || 0;
    });
    total = Math.round(total * 100) / 100;

    // Update total display
    const totalEl = document.getElementById('total-score');
    if (totalEl) {
      this.animateNumber(totalEl, total);
    }

    // Update progress bar
    const progressBar = document.getElementById('score-progress-bar');
    if (progressBar) {
      progressBar.style.width = `${Math.min(total * 10, 100)}%`;

      // Color based on score
      if (total < 5) progressBar.style.background = 'var(--score-fail)';
      else if (total < 7) progressBar.style.background = 'linear-gradient(90deg, var(--score-pass), var(--score-good))';
      else if (total < 9) progressBar.style.background = 'linear-gradient(90deg, var(--score-good), var(--score-excellent))';
      else progressBar.style.background = 'var(--accent-gradient)';
    }

    // Update grade badge
    const gradeInfo = getGradeInfo(total);
    const gradeBadge = document.getElementById('grade-badge');
    if (gradeBadge) {
      gradeBadge.textContent = `${gradeInfo.emoji} ${gradeInfo.label}`;
      gradeBadge.className = `grade-badge grade-${gradeInfo.key}`;
    }

    // Save to active student and update list badge directly
    if (this.currentStudentIndex >= 0 && this.currentStudentIndex < this.students.length) {
      const student = this.students[this.currentStudentIndex];
      student.scores = { ...this.scores };
      student.totalScore = total;

      const activeItem = document.querySelector(`.student-item[data-index="${this.currentStudentIndex}"]`);
      if (activeItem) {
        const badgeEl = activeItem.querySelector('.student-item-badge');
        if (badgeEl) {
          const isGraded = Object.keys(this.scores).length > 0;
          badgeEl.textContent = isGraded ? `${total.toFixed(1)} - ${gradeInfo.label}` : 'Chưa chấm';
          badgeEl.className = `student-item-badge ${isGraded ? `badge-${gradeInfo.key}` : 'badge-fail'}`;
        }
      }
    }
  },

  animateNumber(el, targetValue) {
    const currentValue = parseFloat(el.textContent) || 0;
    const diff = targetValue - currentValue;
    const steps = 20;
    const stepValue = diff / steps;
    let step = 0;

    const animate = () => {
      step++;
      if (step <= steps) {
        el.textContent = (currentValue + stepValue * step).toFixed(1);
        requestAnimationFrame(animate);
      } else {
        el.textContent = targetValue.toFixed(1);
      }
    };

    requestAnimationFrame(animate);
  },

  // ==================== Export ====================

  handleExport() {
    this.syncStudentInfo();
    this.saveCurrentStudentState();

    // Validate: at least some info
    if (!this.studentInfo.hoTen && !this.studentInfo.mssv) {
      this.showToast('Vui lòng điền thông tin sinh viên trước khi xuất', 'error');
      return;
    }

    // Prepare scores array
    const scoresArray = RUBRIC_DATA.criteria.map(c => ({
      criterionId: c.id,
      score: this.scores[c.id]?.score || 0,
      weight: c.weight,
      weightedScore: this.scores[c.id]?.weightedScore || 0,
    }));

    const total = scoresArray.reduce((sum, s) => sum + s.weightedScore, 0);

    try {
      const filename = ExcelExport.exportToExcel(this.studentInfo, scoresArray, Math.round(total * 100) / 100);
      this.showToast(`Đã xuất file: ${filename}`, 'success');
    } catch (err) {
      console.error('Export error:', err);
      this.showToast('Lỗi khi xuất file Excel', 'error');
    }
  },

  handleExportAll() {
    this.syncStudentInfo();
    this.saveCurrentStudentState();

    if (this.students.length === 0) {
      this.showToast('Không có dữ liệu sinh viên để xuất', 'error');
      return;
    }

    try {
      const filename = ExcelExport.exportAllToExcel(this.students);
      this.showToast(`Đã xuất tất cả: ${filename}`, 'success');
    } catch (err) {
      console.error('Export all error:', err);
      this.showToast('Lỗi khi xuất tất cả sinh viên', 'error');
    }
  },

  // ==================== Clear / Reset ====================

  handleClear() {
    // Clear raw text
    const rawText = document.getElementById('raw-text');
    if (rawText) rawText.value = '';

    // Clear preview
    const preview = document.getElementById('parse-preview');
    if (preview) {
      preview.classList.remove('active');
      preview.innerHTML = '';
    }

    // Clear student info
    ['input-hoidong', 'input-hoten', 'input-mssv', 'input-detai'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });

    this.studentInfo = { hoiDong: '', hoTen: '', mssv: '', deTai: '' };

    // Clear student list state
    this.students = [];
    this.currentStudentIndex = -1;

    const listCard = document.getElementById('student-list-card');
    if (listCard) listCard.style.display = 'none';

    const container = document.getElementById('student-list-container');
    if (container) container.innerHTML = '';

    this.showToast('Đã xóa thông tin', 'info');
  },

  handleResetScores() {
    this.scores = {};

    // Clear all score inputs
    document.querySelectorAll('.score-input').forEach(input => {
      input.value = '';
      input.className = 'score-input';
    });

    // Clear weighted scores
    document.querySelectorAll('.weighted-score-cell').forEach(cell => {
      cell.textContent = '0';
    });

    // Clear level highlights
    document.querySelectorAll('.level-cell').forEach(cell => {
      cell.classList.remove('selected-fail', 'selected-pass', 'selected-good', 'selected-excellent');
    });

    this.updateTotalScore();
    this.showToast('Đã reset điểm số', 'info');
  },

  // ==================== Toast Notifications ====================

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span> <span>${message}</span>`;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      toast.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },
};

// ==================== Initialize on DOM ready ====================
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
