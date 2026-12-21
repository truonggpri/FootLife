// Mỗi dòng gồm câu hỏi và ba cách đáp theo thứ tự thận trọng, tự tin, khiêu khích.
const debutText={
 reason:[
 'Điều gì ở {club} khiến anh gật đầu?|Tôi thích cách đội tạo cơ hội cho những người chịu khó tập luyện.|Tôi thấy ở đây cơ hội để cùng nhau nâng cúp.|Có những lời mời mà từ chối mới là thiếu tham vọng.',
 'Ai có tiếng nói quyết định trong lựa chọn này?|Tôi hỏi gia đình trước. Khi cả nhà yên tâm, tôi mới ký.|Tôi tự quyết định. Đến lúc tôi thử sức ở đây rồi.|Tôi chọn đường đi cho mình, người ngoài nói gì cũng được.',
 'Nếu chỉ có một buổi tập để chứng minh mình hợp với đội, anh sẽ làm gì?|Học cách các đồng đội gọi bóng đã.|Tôi sẽ xin vào đội hình đối kháng ngay.|Tôi sẽ chọn đấu với người giỏi nhất đội.',
 'Anh muốn tìm thấy điều gì ở phòng thay đồ mới?|Mấy người đủ thân để nhắc thẳng khi tôi sai.|Những đồng đội muốn thắng ngay cả lúc tập.|Tôi hy vọng ở đây chẳng ai được đá chính nhờ tên tuổi.',
 'Anh hình dung thế nào về lần đầu bước ra sân nhà?|Tôi sẽ nhìn lên khán đài tìm người thân.|Tôi muốn nghe cả sân gọi tên mình khi hết trận.|Tôi muốn đội khách nhớ mãi chuyến đi này.',
 'Vì sao đây là thời điểm thích hợp để anh đến {club}?|Tôi đã chuẩn bị kỹ cho sự thay đổi này.|Tôi đủ sức nhận thêm trách nhiệm ngay bây giờ.|Chờ thêm thì người khác sẽ lấy mất chỗ của tôi.'
 ],
 goal:[
 'Cuối mùa, anh muốn nhìn thấy điều gì trên bảng tổng kết?|Số phút thi đấu tăng đều qua từng tháng.|Tên đội mình ở vị trí cao nhất có thể.|Tôi muốn những đội từng bỏ qua tôi phải tiếc.',
 'Mục tiêu trong tháng đầu của anh là gì?|Nhớ hết các phương án phối hợp của đội.|Có mặt trong đội hình xuất phát bằng thực lực.|Khiến HLV khó xử mỗi lần định để tôi dự bị.',
 'Anh muốn người hâm mộ nhớ đến mình vì điều gì?|Vì tôi vẫn chạy khi đội đang bị dẫn.|Vì tôi dám nhận trách nhiệm ở những phút cuối.|Vì khán giả đội khách luôn phải la ó mỗi khi tôi chạm bóng.',
 'Một mùa giải thành công với anh trông như thế nào?|Khi đồng đội tin tưởng giao việc khó cho tôi.|Khi chúng tôi chơi những trận quyết định danh hiệu.|Tôi không đến đây để ăn mừng một vị trí an toàn.',
 'Anh sẽ đo tiến bộ của mình bằng cách nào?|Tôi xem lại từng trận với ban huấn luyện.|Tôi muốn cải thiện cả những chỉ số tốt nhất của mình.|Cứ nhìn xem ai còn dám coi thường tôi vào cuối mùa.',
 'Nếu đội gặp chuỗi trận khó khăn, anh sẽ làm gì?|Tôi sẽ ở lại tập thêm cùng các bạn.|Tôi sẵn sàng đứng ra nhận phần việc khó nhất.|Tôi sẽ nói thẳng nếu có ai đá dưới sức.'
 ],
 shirt:[
 'Số {no} có ý nghĩa gì với anh?|Từ hôm nay nó sẽ nhắc tôi nhớ ngày ra mắt.|Tôi muốn bọn trẻ mặc áo số {no} khi đá ngoài phố.|Rồi mọi người sẽ nhớ ngay tên tôi khi thấy số này.',
 'Anh sẽ tặng chiếc áo số {no} đầu tiên cho ai?|Cho gia đình, họ đã theo tôi từ sân bóng đầu tiên.|Cho một cổ động viên nhí ở trận thắng đầu tiên.|Cho người từng bảo tôi không đủ sức đến đây.',
 'Anh muốn viết gì khi ký lên lưng áo cho fan?|Cảm ơn vì đã ở lại đến phút cuối.|Cùng nhau làm nên lịch sử nhé!|Nhớ giữ kỹ, một ngày chiếc áo này sẽ rất đáng giá.',
 'Nếu khán đài hô vang số {no}, anh sẽ đáp lại thế nào?|Tôi sẽ vỗ tay cảm ơn cả sân.|Tôi sẽ đưa tay lên để mọi người hô to hơn nữa.|Tôi sẽ quay sang xem khán đài đối thủ có nghe rõ chưa.'
 ],
 coach:[
 'Anh mong HLV {coach} giúp mình điều gì?|Chỉ cho tôi những lỗi di chuyển mà tôi tự xem lại vẫn bỏ sót.|Giao cho tôi nhiệm vụ khó ở các trận lớn.|Cứ để tôi tự do trên sân rồi thầy sẽ thấy.',
 'Nếu HLV yêu cầu đổi vị trí thì sao?|Tôi sẽ hỏi kỹ nhiệm vụ mới và thử trên sân tập.|Tôi tin mình có thể làm tốt ở nhiều vị trí.|Tôi sẽ tranh luận nếu thầy dùng sai sở trường của tôi.',
 'Anh phản ứng thế nào nếu phải ngồi dự bị trận đầu?|Tôi sẽ khởi động thật kỹ để sẵn sàng vào sân.|Chỉ cần vài phút là tôi có thể thay đổi trận đấu.|Để tôi trên ghế có khi lại giúp đối thủ đấy.',
 'Anh muốn nói gì với người đang cạnh tranh vị trí với mình?|Mong chúng ta giúp nhau tiến bộ mỗi ngày.|Hẹn gặp trên sân tập, ai tốt hơn thì đá.|Cậu ấy nên quen dần với việc có tôi ở đây.'
 ],
 old:[
 'Anh có điều gì muốn nhắn gửi tới fan {old}?|Cảm ơn vì đã ở bên tôi cả những ngày chơi tệ.|Tôi sẽ mang những gì học được ở đó đến sân chơi mới.|Mong mọi người tôn trọng quyết định của tôi, dù có khó nghe.',
 'Ngày gặp lại {old}, anh có ngại bị la ó không?|Tôi hiểu nếu có người vẫn còn buồn.|Tôi sẽ tập trung giúp {club} giành ba điểm.|Càng ồn tôi càng thích đá.',
 'Anh sẽ nhớ điều gì nhất ở {old}?|Những bữa ăn cùng đồng đội sau buổi tập.|Những lần chúng tôi cùng nhau vượt khó.|Tôi thích nhìn về phía trước hơn là nhắc chuyện cũ.',
 'Nếu được nói một câu trước phòng thay đồ cũ, anh sẽ nói gì?|Cảm ơn mọi người đã kiên nhẫn với tôi.|Hẹn gặp lại trong một trận đấu thật hay.|Lần tới gặp nhau đừng mong tôi nhẹ chân.'
 ],
 rival:[
 'Fan {old} gọi việc sang {club} là phản bội. Anh trả lời sao?|Tôi hiểu nỗi buồn đó và luôn biết ơn họ.|Tôi chọn thử thách này và sẽ chịu trách nhiệm trên sân.|Nếu họ gọi thế thì cứ để họ gọi. Giờ tôi chiến đấu cho {club}.',
 'Anh sẽ ăn mừng nếu góp công đánh bại {old} chứ?|Tôi sẽ giữ chừng mực vì những người từng cổ vũ mình.|Tôi sẽ chạy về phía khán đài của {club}.|Thắng đối thủ lớn thế này thì sao phải giấu niềm vui?',
 'Bạn cũ bảo anh đã chọn sai màu áo. Anh nói gì?|Tình bạn vẫn còn dù trên sân chúng tôi là đối thủ.|Tôi thấy mình hợp màu áo này. Cứ đợi trận tới nhé.|Nhìn bảng tỷ số sau trận rồi hãy nói ai sai.',
 'Anh sẵn sàng cho sức ép từ hai phía ở trận đại chiến chưa?|Tôi sẽ giữ bình tĩnh, tránh làm căng thêm tình hình.|Đó chính là trận đấu tôi muốn góp mặt nhất.|Tôi muốn bên kia phải im tiếng ngay trên sân nhà của họ.'
 ],
 fee:[
 'Mức phí {fee} có làm anh mất ngủ?|Điều tôi nghĩ tới là buổi tập sáng mai.|Tôi tin mình sẽ chứng minh được giá trị đó.|Một năm nữa có khi người ta còn bảo mua rẻ.',
 'Nhiều người chê {fee} là quá đắt. Anh nghĩ sao?|Tôi hiểu họ muốn thấy kết quả trước.|Cứ cho tôi một mùa rồi mình nói tiếp.|Người chê hôm nay có khi mai lại xếp hàng mua áo.',
 'CLB bỏ ra {fee}. Anh định đáp lại niềm tin đó thế nào?|Bằng việc đến sân sớm và tập đủ mỗi ngày.|Bằng những màn trình diễn ở các trận lớn.|Muốn có người tạo khác biệt thì phải chịu chi thôi.',
 'Nếu sau vài trận người ta vẫn chỉ nói về {fee} thì sao?|Tôi sẽ kiên nhẫn và lắng nghe góp ý.|Tôi sẽ cho họ chủ đề khác bằng phong độ của mình.|Họ cứ đếm tiền, tôi đếm điểm trên sân.'
 ],
 free:[
 'Gia nhập tự do giúp anh bớt áp lực không?|Tôi vẫn phải giành lòng tin như mọi người.|Tôi muốn đây là bản hợp đồng đáng nhớ nhất mùa.|Không tốn phí mà có tôi, đội còn muốn gì hơn?',
 'Anh có thấy mình bị đánh giá thấp vì không có phí chuyển nhượng?|Tôi hiểu người ta cần thời gian để biết tôi.|Tôi sẽ tự định giá mình bằng kết quả.|Đội bỏ lỡ tôi sẽ sớm thấy tiếc.',
 'Quyền tự chọn bến đỗ có ý nghĩa gì với anh?|Tôi có thời gian bàn kỹ với gia đình.|Tôi được chọn đội phù hợp với mục tiêu của mình.|Chẳng ai có thể quyết định hộ tôi nữa.',
 'Fan gọi anh là món hời của mùa giải, anh có đồng ý?|Cứ để tôi thi đấu vài trận đã.|Tôi sẽ cố biến lời khen ấy thành sự thật.|Đến cuối mùa họ sẽ phải gọi là món hời của thập kỷ.'
 ],
 loan:[
 'Anh muốn đạt được gì trước khi hết hạn mượn?|Tôi muốn tích lũy từng phút trên sân.|Tôi muốn đội tin dùng mình trong những trận then chốt.|Tôi muốn CLB chủ quản phải tự hỏi vì sao đã cho mượn.',
 'Anh có mong được {club} mua đứt?|Tôi tôn trọng cả hai đội và chưa tính xa.|Nếu chơi đủ tốt, tôi sẽ có quyền lựa chọn.|Lúc đó có khi nhiều đội cùng gọi điện đấy.',
 'Làm sao để fan tin anh hết lòng dù chỉ đến theo dạng mượn?|Cứ xem cách tôi chạy về hỗ trợ đồng đội.|Tôi muốn để lại dấu ấn ngay trong trận đầu.|Tôi sẽ chơi máu lửa hơn cả những người có hợp đồng dài hạn.',
 'Anh sẽ báo cáo gì với đội chủ quản sau tháng đầu?|Tôi sẽ gửi cả những đoạn video mình mắc lỗi.|Tôi muốn họ thấy mình tiến bộ qua từng vòng.|Họ cứ xem đội hình xuất phát bên này là đủ.'
 ],
 back:[
 'Cảm giác khi bước vào phòng thay đồ quen thuộc thế nào?|Tôi vui khi lại được gặp mọi người.|Tôi trở về với sự tự tin lớn hơn trước.|Tôi về để giành lại chỗ của mình.',
 'Quãng thời gian đi mượn thay đổi anh ra sao?|Tôi học được cách lắng nghe ở một tập thể mới.|Tôi đã sẵn sàng gánh thêm trách nhiệm.|Tôi biết mình xứng đáng hơn một chỗ dự bị.',
 'Anh có lời nào gửi đến {old} sau khi hết thời gian mượn?|Cảm ơn mọi người đã đón tôi như người nhà.|Tôi sẽ dùng những gì đã học để tiến xa hơn.|Giờ nếu gặp lại, tôi biết cách gây khó cho họ rồi.',
 'Anh có lo lại được đem cho mượn?|Tôi tập trung vào những việc mình kiểm soát được.|Tôi sẽ khiến HLV muốn giữ tôi lại.|Nếu còn định cho mượn thì phải hỏi ý tôi trước.'
 ],
 buy:[
 'Điều gì khiến anh muốn ở lại sau khi hết hạn mượn?|Tôi cảm thấy mình được đón nhận ở đây.|Tôi muốn hoàn thành những mục tiêu còn dang dở.|Tôi nghĩ đội cũng hiểu họ cần tôi đến mức nào.',
 'Ký chính thức có thay đổi vị thế của anh không?|Ngày mai tôi vẫn đến tập như thường lệ.|Tôi sẵn sàng nhận vai trò lớn hơn.|Giờ chẳng ai có thể gọi tôi là khách nữa.',
 'Anh chờ ngày được mua đứt bao lâu rồi?|Từ khi tôi thấy nơi này giống như nhà.|Tôi đã đặt mục tiêu ấy từ buổi tập đầu.|Tôi chỉ ngạc nhiên là họ mất lâu thế.',
 'Anh nhắn gì tới những fan đã kêu gọi đội mua đứt anh?|Tôi đọc được nhiều lời nhắn và rất biết ơn.|Tôi sẽ đáp lại bằng những trận đấu đáng nhớ.|Có lẽ lần sau ban lãnh đạo nên nghe họ sớm hơn.'
 ]
}
