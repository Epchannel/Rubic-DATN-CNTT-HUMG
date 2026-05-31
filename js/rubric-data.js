/**
 * Rubric Data - Phiếu Chấm Đồ Án Tốt Nghiệp
 * Trường Đại Học Mỏ - Địa Chất
 * Ngành: Công Nghệ Thông Tin - 7480201
 */

const RUBRIC_DATA = {
  school: 'TRƯỜNG ĐẠI HỌC MỎ - ĐỊA CHẤT',
  faculty: 'KHOA CÔNG NGHỆ THÔNG TIN',
  formTitle: 'PHIẾU CHẤM ĐỒ ÁN TỐT NGHIỆP',
  major: 'NGÀNH: CÔNG NGHỆ THÔNG TIN - 7480201',

  scoreLevels: [
    { key: 'fail', label: 'Không đạt (<5)', color: 'fail', min: 0, max: 4.9 },
    { key: 'pass', label: 'Đạt (5-6)', color: 'pass', min: 5, max: 6.9 },
    { key: 'good', label: 'Khá (7-8)', color: 'good', min: 7, max: 8.9 },
    { key: 'excellent', label: 'Tốt/Xuất sắc (9-10)', color: 'excellent', min: 9, max: 10 },
  ],

  criteria: [
    {
      id: 1,
      name: '1. Kiến thức & áp dụng CNTT',
      weight: 15,
      levels: {
        fail: 'Không hiểu hoặc áp dụng sai kiến thức toán, CTDL&GT, lập trình, CSDL; giải pháp không có cơ sở kỹ thuật.',
        pass: 'Hiểu và áp dụng được kiến thức cơ bản nhưng còn sai sót; chưa liên kết tốt giữa các thành phần.',
        good: 'Áp dụng đúng kiến thức; có liên kết hợp lý giữa thuật toán, lập trình và dữ liệu.',
        excellent: 'Áp dụng sâu và linh hoạt; tối ưu giải pháp; có mở rộng hoặc cải tiến so với cách tiếp cận thông thường.',
      },
    },
    {
      id: 2,
      name: '2. Phân tích bài toán & tư duy',
      weight: 15,
      levels: {
        fail: 'Không xác định rõ bài toán; yêu cầu mơ hồ; thiếu logic.',
        pass: 'Xác định được bài toán nhưng chưa đầy đủ; phân tích còn đơn giản.',
        good: 'Xác định đúng và đầy đủ bài toán; có phân tích yêu cầu và ràng buộc.',
        excellent: 'Phân tích sâu; có phản biện, so sánh các hướng tiếp cận; thể hiện rõ tư duy hệ thống và đạo đức nghề nghiệp.',
      },
    },
    {
      id: 3,
      name: '3. Lựa chọn phương pháp & công nghệ',
      weight: 10,
      levels: {
        fail: 'Lựa chọn sai hoặc không phù hợp công nghệ/phương pháp.',
        pass: 'Lựa chọn được công nghệ nhưng chưa phù hợp tối ưu; thiếu giải thích.',
        good: 'Lựa chọn hợp lý; có giải thích cơ bản.',
        excellent: 'Lựa chọn tối ưu; có so sánh nhiều phương án; cập nhật công nghệ mới phù hợp.',
      },
    },
    {
      id: 4,
      name: '4. Thiết kế hệ thống',
      weight: 15,
      levels: {
        fail: 'Không có hoặc thiết kế sai; thiếu kiến trúc hệ thống.',
        pass: 'Thiết kế sơ sài; thiếu một số thành phần (DB, API, kiến trúc).',
        good: 'Thiết kế đầy đủ; kiến trúc hợp lý; dữ liệu và luồng xử lý rõ ràng.',
        excellent: 'Thiết kế tối ưu; có sơ đồ rõ ràng (UML/architecture); có tính mở rộng, bảo trì và hiệu năng.',
      },
    },
    {
      id: 5,
      name: '5. Xây dựng & triển khai',
      weight: 15,
      levels: {
        fail: 'Hệ thống không chạy hoặc lỗi nghiêm trọng.',
        pass: 'Hệ thống chạy nhưng nhiều lỗi; chức năng chưa đầy đủ.',
        good: 'Hệ thống hoạt động ổn định; đáp ứng yêu cầu.',
        excellent: 'Hệ thống hoàn chỉnh; ổn định; có triển khai thực tế (server/app); có tối ưu hiệu năng.',
      },
    },
    {
      id: 6,
      name: '6. Đề xuất giải pháp & ứng dụng',
      weight: 10,
      levels: {
        fail: 'Không đề xuất được giải pháp hoặc giải pháp không phù hợp.',
        pass: 'Giải pháp đơn giản; ít giá trị thực tiễn.',
        good: 'Giải pháp phù hợp với bài toán; có khả năng ứng dụng.',
        excellent: 'Giải pháp sáng tạo; có giá trị thực tiễn cao; có thể triển khai trong doanh nghiệp.',
      },
    },
    {
      id: 7,
      name: '7. Đánh giá, vận hành & cải tiến',
      weight: 10,
      levels: {
        fail: 'Không có đánh giá; không kiểm thử.',
        pass: 'Có đánh giá nhưng sơ sài; thiếu số liệu.',
        good: 'Đánh giá hợp lý; có test, có số liệu cơ bản.',
        excellent: 'Đánh giá đầy đủ (test, metrics); có vận hành thử; đề xuất cải tiến rõ ràng.',
      },
    },
    {
      id: 8,
      name: '8. Báo cáo & trình bày',
      weight: 10,
      levels: {
        fail: 'Báo cáo kém; trình bày khó hiểu; không trả lời được câu hỏi.',
        pass: 'Báo cáo đạt mức cơ bản; trình bày chưa rõ ràng.',
        good: 'Báo cáo rõ ràng; trình bày tốt; trả lời được câu hỏi.',
        excellent: 'Báo cáo chuyên nghiệp; trình bày logic; demo tốt; sử dụng tiếng Anh chuyên môn hiệu quả.',
      },
    },
  ],
};

// Utility: Get grade label based on total score
function getGradeInfo(totalScore) {
  if (totalScore < 5) return { label: 'Không đạt', key: 'fail', emoji: '❌' };
  if (totalScore < 7) return { label: 'Đạt', key: 'pass', emoji: '✅' };
  if (totalScore < 9) return { label: 'Khá - Giỏi', key: 'good', emoji: '🌟' };
  return { label: 'Xuất sắc', key: 'excellent', emoji: '🏆' };
}

// Utility: Get score color class
function getScoreColorClass(score) {
  if (score < 5) return 'score-fail';
  if (score < 7) return 'score-pass';
  if (score < 9) return 'score-good';
  return 'score-excellent';
}
