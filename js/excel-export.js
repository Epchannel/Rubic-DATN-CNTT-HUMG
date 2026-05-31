/**
 * Excel Export Module
 * Xuất file Excel theo đúng format Phiếu Chấm ĐATN
 * Sử dụng SheetJS (xlsx)
 */

const ExcelExport = {
  /**
   * Export rubric form to Excel file
   * @param {Object} studentInfo - { hoiDong, hoTen, mssv, deTai }
   * @param {Array} scores - Array of { criterionId, score, weight, weightedScore }
   * @param {number} totalScore - Total weighted score
   */
  exportToExcel(studentInfo, scores, totalScore) {
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const wsData = this.buildSheetData(studentInfo, scores, totalScore);
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Apply column widths
    ws['!cols'] = [
      { wch: 6 },   // A: STT/Criterion number
      { wch: 22 },  // B: Criterion name / Họ tên
      { wch: 22 },  // C: Không đạt
      { wch: 22 },  // D: Đạt / Hội đồng
      { wch: 22 },  // E: Khá / MSSV
      { wch: 22 },  // F: Tốt/Xuất sắc
      { wch: 8 },   // G: Điểm
      { wch: 10 },  // H: Trọng số
      { wch: 12 },  // I: Điểm quy đổi
    ];

    // Apply merges
    ws['!merges'] = [
      // Header merges
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }, // School name A1:D1
      { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } }, // Faculty A2:D2
      { s: { r: 3, c: 2 }, e: { r: 3, c: 7 } }, // Form title C4:H4
      { s: { r: 4, c: 2 }, e: { r: 4, c: 7 } }, // Major C5:H5
      { s: { r: 5, c: 2 }, e: { r: 5, c: 7 } }, // Hội đồng label + value C6:H6

      // Student info merges
      { s: { r: 7, c: 0 }, e: { r: 7, c: 1 } }, // Empty row
      { s: { r: 8, c: 0 }, e: { r: 8, c: 3 } }, // Họ tên SV A9:D9
      { s: { r: 8, c: 4 }, e: { r: 8, c: 8 } }, // MSSV E9:I9
      { s: { r: 9, c: 0 }, e: { r: 9, c: 8 } }, // Tên đề tài A10:I10

      // Total row merge
      { s: { r: 20, c: 0 }, e: { r: 20, c: 7 } }, // Tổng label
    ];

    // Apply styles (basic - SheetJS free version has limited styling)
    this.applyBasicStyles(ws, scores.length);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Phiếu chấm');

    // Generate filename
    const mssvStr = studentInfo.mssv || 'unknown';
    const nameStr = (studentInfo.hoTen || 'SV')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .replace(/\s+/g, '_');
    const filename = `Phieu_cham_DATN_${mssvStr}_${nameStr}.xlsx`;

    // Download
    XLSX.writeFile(wb, filename);

    return filename;
  },

  /**
   * Build sheet data as array of arrays
   */
  buildSheetData(studentInfo, scores, totalScore) {
    const data = [];

    // Row 1: School name
    data.push([RUBRIC_DATA.school, '', '', '', '', '', '', '', '']);
    // Row 2: Faculty
    data.push([RUBRIC_DATA.faculty, '', '', '', '', '', '', '', '']);
    // Row 3: Empty
    data.push(['', '', '', '', '', '', '', '', '']);
    // Row 4: Form title
    data.push(['', '', RUBRIC_DATA.formTitle, '', '', '', '', '', '']);
    // Row 5: Major
    data.push(['', '', RUBRIC_DATA.major, '', '', '', '', '', '']);
    // Row 6: Hội đồng
    data.push(['', '', `Hội đồng: ${studentInfo.hoiDong || ''}`, '', '', '', '', '', '']);
    // Row 7: Empty
    data.push(['', '', '', '', '', '', '', '', '']);
    // Row 8: Empty separator
    data.push(['', '', '', '', '', '', '', '', '']);
    // Row 9: Student info
    data.push([`Họ tên SV: ${studentInfo.hoTen || ''}`, '', '', '', `MSSV: ${studentInfo.mssv || ''}`, '', '', '', '']);
    // Row 10: Topic
    data.push([`Tên đề tài: ${studentInfo.deTai || ''}`, '', '', '', '', '', '', '', '']);

    // Row 11: Empty
    data.push(['', '', '', '', '', '', '', '', '']);

    // Row 12: Table header
    data.push([
      'Tiêu chí',
      'Không đạt (<5)',
      'Đạt (5-6)',
      'Khá (7-8)',
      'Tốt/Xuất sắc (9-10)',
      '',
      'Điểm',
      'Trọng số',
      'Điểm quy đổi',
    ]);

    // Row 13-20: Criteria data
    RUBRIC_DATA.criteria.forEach((criterion, index) => {
      const scoreData = scores.find(s => s.criterionId === criterion.id) || {};
      const rowNum = 13 + index;
      data.push([
        criterion.name,
        criterion.levels.fail,
        criterion.levels.pass,
        criterion.levels.good,
        criterion.levels.excellent,
        '',
        scoreData.score || 0,
        criterion.weight,
        { t: 'n', f: `G${rowNum}*H${rowNum}/100` },
      ]);
    });

    // Row 21: Total
    data.push(['', '', '', '', '', '', '', 'Tổng', { t: 'n', f: 'SUM(I13:I20)' }]);

    return data;
  },

  /**
   * Apply basic cell styles
   */
  applyBasicStyles(ws, criteriaCount) {
    // Set row heights (approximate)
    ws['!rows'] = [];
    for (let i = 0; i < 22; i++) {
      ws['!rows'].push({ hpt: i >= 11 && i <= 19 ? 60 : 20 });
    }

    // Bold headers and key cells
    const boldCells = ['A1', 'A2', 'C4', 'C5', 'C6'];
    boldCells.forEach(ref => {
      if (ws[ref]) {
        ws[ref].s = { font: { bold: true } };
      }
    });
  },

  /**
   * Export all students to a single multi-sheet Excel file
   * @param {Array<Object>} students - Array of student objects containing scores
   * @returns {string} The output filename
   */
  exportAllToExcel(students) {
    if (!students || students.length === 0) {
      throw new Error('Danh sách sinh viên trống');
    }

    const wb = XLSX.utils.book_new();

    students.forEach((student, index) => {
      // Reconstruct scoresArray
      const scoresArray = RUBRIC_DATA.criteria.map(c => ({
        criterionId: c.id,
        score: student.scores?.[c.id]?.score || 0,
        weight: c.weight,
        weightedScore: student.scores?.[c.id]?.weightedScore || 0,
      }));

      const total = scoresArray.reduce((sum, s) => sum + s.weightedScore, 0);
      const roundedTotal = Math.round(total * 100) / 100;

      const wsData = this.buildSheetData(student, scoresArray, roundedTotal);
      const ws = XLSX.utils.aoa_to_sheet(wsData);

      // Apply column widths
      ws['!cols'] = [
        { wch: 6 },   // A: STT
        { wch: 22 },  // B: Criterion name
        { wch: 22 },  // C: Không đạt
        { wch: 22 },  // D: Đạt
        { wch: 22 },  // E: Khá
        { wch: 22 },  // F: Tốt/Xuất sắc
        { wch: 8 },   // G: Điểm
        { wch: 10 },  // H: Trọng số
        { wch: 12 },  // I: Điểm quy đổi
      ];

      // Apply merges
      ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }, // A1:D1
        { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } }, // A2:D2
        { s: { r: 3, c: 2 }, e: { r: 3, c: 7 } }, // C4:H4
        { s: { r: 4, c: 2 }, e: { r: 4, c: 7 } }, // C5:H5
        { s: { r: 5, c: 2 }, e: { r: 5, c: 7 } }, // C6:H6
        { s: { r: 7, c: 0 }, e: { r: 7, c: 1 } },
        { s: { r: 8, c: 0 }, e: { r: 8, c: 3 } }, // A9:D9
        { s: { r: 8, c: 4 }, e: { r: 8, c: 8 } }, // E9:I9
        { s: { r: 9, c: 0 }, e: { r: 9, c: 8 } }, // A10:I10
        { s: { r: 20, c: 0 }, e: { r: 20, c: 7 } }, // A21:H21
      ];

      this.applyBasicStyles(ws, scoresArray.length);

      // Clean sheet name: max 31 characters, remove special characters
      const cleanName = (student.hoTen || 'SV')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .trim();
      
      let sheetName = `${index + 1}. ${cleanName}`.substring(0, 31);
      if (!sheetName.trim()) sheetName = `SV ${index + 1}`;

      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });

    // Generate filename
    const firstHoiDong = students[0].hoiDong || 'unknown';
    const filename = `Phieu_cham_DATN_HD_${firstHoiDong}_${students.length}SV.xlsx`;

    // Download
    XLSX.writeFile(wb, filename);

    return filename;
  },
};
