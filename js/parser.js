/**
 * Raw Text Parser
 * Trích xuất 4 trường thông tin từ raw text:
 * - Hội đồng
 * - Họ tên SV
 * - MSSV
 * - Tên đề tài
 */

const Parser = {
  /**
   * Parse raw text and extract 4 fields
   * @param {string} rawText - The raw text input from user
   * @returns {Object} Extracted fields with confidence
   */
  parse(rawText) {
    if (!rawText || !rawText.trim()) {
      return { hoiDong: null, hoTen: null, mssv: null, deTai: null };
    }

    const text = rawText.trim();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);

    // Try tab-separated/table row parsing first
    for (const line of lines) {
      const parts = line.split(/\t+/).map(p => p.trim()).filter(p => p.length > 0);
      if (parts.length >= 3) {
        // Find which part is MSSV (pure digits, length 6-12)
        const mssvIndex = parts.findIndex(p => /^\d{6,12}$/.test(p));
        if (mssvIndex !== -1) {
          const mssv = parts[mssvIndex];
          // The title/topic is usually the longest part
          let deTai = '';
          let maxLen = 0;
          let deTaiIndex = -1;
          parts.forEach((p, idx) => {
            if (idx !== mssvIndex && p.length > maxLen) {
              maxLen = p.length;
              deTai = p;
              deTaiIndex = idx;
            }
          });

          // The name is usually the next longest string with alphabetical characters, not deTai and not mssv
          let hoTen = '';
          let hoTenIndex = -1;
          parts.forEach((p, idx) => {
            if (idx !== mssvIndex && idx !== deTaiIndex && /[a-zA-ZÀ-ỹ]/.test(p) && p.length > 3) {
              hoTen = p;
              hoTenIndex = idx;
            }
          });

          // Council is whatever is left that might be a number or short string
          let hoiDong = '';
          parts.forEach((p, idx) => {
            if (idx !== mssvIndex && idx !== deTaiIndex && idx !== hoTenIndex) {
              hoiDong = p;
            }
          });

          // Fallback if hoTen not found but we have elements left
          if (!hoTen && parts.length >= 3) {
            // Assume format: MSSV [tab] Name [tab] Topic [tab] Council
            if (mssvIndex === 0) {
              hoTen = parts[1];
              deTai = parts[2];
              hoiDong = parts[3] || null;
            }
          }

          if (mssv && hoTen && deTai) {
            return {
              hoiDong: hoiDong || null,
              hoTen: hoTen,
              mssv: mssv,
              deTai: deTai
            };
          }
        }
      }
    }

    return {
      hoiDong: this.extractHoiDong(text, lines),
      hoTen: this.extractHoTen(text, lines),
      mssv: this.extractMSSV(text, lines),
      deTai: this.extractDeTai(text, lines),
    };
  },

  /**
   * Extract Hội đồng
   */
  extractHoiDong(text, lines) {
    // Pattern: "Hội đồng:" or "HĐ:" followed by value
    const patterns = [
      /[Hh]ội\s*đồng\s*[:：]\s*(.+)/i,
      /HĐ\s*[:：]\s*(.+)/i,
      /[Hh]ội\s*đồng\s+(\d+)/i,
      /HĐ\s*(\d+)/i,
      /[Cc]ouncil\s*[:：]\s*(.+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1].trim().replace(/\s+/g, ' ');
      }
    }

    // Try to find line containing "hội đồng"
    for (const line of lines) {
      if (/hội\s*đồng/i.test(line)) {
        const cleaned = line.replace(/.*hội\s*đồng\s*[:：]?\s*/i, '').trim();
        if (cleaned) return cleaned;
      }
    }

    return null;
  },

  /**
   * Extract Họ tên SV
   */
  extractHoTen(text, lines) {
    const patterns = [
      /[Hh]ọ\s*(?:và\s*)?tên\s*(?:SV|sinh\s*viên)?\s*[:：]\s*(.+)/i,
      /[Ss]inh\s*viên\s*[:：]\s*(.+)/i,
      /[Hh]ọ\s*tên\s*[:：]\s*(.+)/i,
      /SV\s*[:：]\s*(.+)/i,
      /[Tt]ên\s*[:：]\s*(.+)/i,
      /[Ss]tudent\s*(?:name)?\s*[:：]\s*(.+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        let name = match[1].trim();
        // Stop at common delimiters that might follow
        name = name.split(/\s{3,}|\t|MSSV|Mã\s*số/i)[0].trim();
        if (name) return name;
      }
    }

    return null;
  },

  /**
   * Extract MSSV (Student ID - typically numeric)
   */
  extractMSSV(text, lines) {
    const patterns = [
      /MSSV\s*[:：]\s*(\S+)/i,
      /[Mm]ã\s*(?:số\s*)?(?:sinh\s*viên|SV)\s*[:：]\s*(\S+)/i,
      /[Mm]ã\s*SV\s*[:：]\s*(\S+)/i,
      /[Ss]tudent\s*ID\s*[:：]\s*(\S+)/i,
      /MSV\s*[:：]\s*(\S+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    // Try finding a standalone number that looks like a student ID (6-12 digits)
    for (const line of lines) {
      if (/mssv|mã\s*số|mã\s*sv/i.test(line)) {
        const numMatch = line.match(/\b(\d{6,12})\b/);
        if (numMatch) return numMatch[1];
      }
    }

    return null;
  },

  /**
   * Extract Tên đề tài
   */
  extractDeTai(text, lines) {
    const patterns = [
      /[Tt]ên\s*đề\s*tài\s*[:：]\s*(.+)/i,
      /[Đđ]ề\s*tài\s*[:：]\s*(.+)/i,
      /[Tt]opic\s*[:：]\s*(.+)/i,
      /[Tt]itle\s*[:：]\s*(.+)/i,
      /[Nn]ội\s*dung\s*đề\s*tài\s*[:：]\s*(.+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        let topic = match[1].trim();
        // Remove trailing punctuation if any
        topic = topic.replace(/[.;]+$/, '').trim();
        if (topic) return topic;
      }
    }

    // Multi-line: find "đề tài" label, and the next line might be the content
    for (let i = 0; i < lines.length; i++) {
      if (/^(?:tên\s*)?đề\s*tài\s*[:：]?\s*$/i.test(lines[i]) && i + 1 < lines.length) {
        return lines[i + 1].trim();
      }
    }

    return null;
  },

  /**
   * Get parse result summary for preview
   */
  getSummary(result) {
    const fields = [
      { key: 'hoiDong', label: 'Hội đồng' },
      { key: 'hoTen', label: 'Họ tên SV' },
      { key: 'mssv', label: 'MSSV' },
      { key: 'deTai', label: 'Tên đề tài' },
    ];

    return fields.map(f => ({
      ...f,
      value: result[f.key],
      found: result[f.key] !== null && result[f.key] !== '',
    }));
  },

  /**
   * Parse raw text containing multiple student records
   * @param {string} rawText - The raw text input from user
   * @returns {Array<Object>} Array of extracted student objects
   */
  parseMultiple(rawText) {
    if (!rawText || !rawText.trim()) return [];

    const text = rawText.trim();
    
    // First try block parsing (split by double newlines or lines starting with field markers)
    // If we have markers like "Họ tên" or "MSSV" multiple times, it's definitely a block format.
    const hasMultipleBlocks = (text.match(/Họ tên|MSSV|Sinh viên/gi) || []).length > 1;
    
    if (hasMultipleBlocks) {
      const blocks = text.split(/\r?\n\s*\r?\n/).filter(b => b.trim().length > 0);
      const students = [];
      for (const block of blocks) {
        const student = this.parse(block);
        if (student.hoTen || student.mssv) {
          students.push(student);
        }
      }
      if (students.length > 0) return students;
    }

    // Otherwise, try line-by-line format
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    const students = [];

    for (const line of lines) {
      // Split by tab first, fallback to 2 or more spaces
      let parts = line.split(/\t+/).map(p => p.trim()).filter(p => p.length > 0);
      if (parts.length < 3) {
        parts = line.split(/\s{2,}/).map(p => p.trim()).filter(p => p.length > 0);
      }

      if (parts.length >= 3) {
        // Formats:
        // 1. MSSV [tab] Họ tên [tab] Tên đề tài [tab] Hội đồng
        // 2. Họ tên [tab] MSSV [tab] Tên đề tài [tab] Hội đồng
        let mssv = '';
        let hoTen = '';
        let deTai = '';
        let hoiDong = '';

        // If first part is numeric or alphanumeric starting with digit (typical MSSV)
        if (/^\w?\d{6,12}$/.test(parts[0]) || /^\d+$/.test(parts[0])) {
          mssv = parts[0];
          hoTen = parts[1];
          deTai = parts[2];
          hoiDong = parts[3] || '';
        } else if (/^\w?\d{6,12}$/.test(parts[1]) || /^\d+$/.test(parts[1])) {
          // If second part is MSSV (Name, MSSV, Topic, Council)
          hoTen = parts[0];
          mssv = parts[1];
          deTai = parts[2];
          hoiDong = parts[3] || '';
        } else {
          // Fallback to: first is MSSV, second is name, third is topic
          mssv = parts[0];
          hoTen = parts[1];
          deTai = parts[2];
          hoiDong = parts[3] || '';
        }

        if (mssv && hoTen) {
          students.push({
            hoiDong: hoiDong || null,
            hoTen: hoTen,
            mssv: mssv,
            deTai: deTai || null
          });
        }
      }
    }

    // Fallback: If line-by-line didn't find multiple but we got exactly one from Parser.parse
    if (students.length === 0) {
      const single = this.parse(text);
      if (single.hoTen || single.mssv) {
        students.push(single);
      }
    }

    return students;
  },
};
