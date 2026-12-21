// Mỗi dòng gồm lời nhắn và ba cách trả lời cùng chủ đề.
const roomText={
 captain:[
 'Chào mừng đến {club}! Cả đội đang ngồi ăn. Cậu muốn ngồi cùng ai?|Tôi qua ngồi với mấy bạn trẻ cho dễ bắt chuyện.|Cho tôi ngồi gần ban cán sự để hỏi chuyện chiến thuật nhé.|Hôm nay tôi muốn ăn một mình.',
 'Cậu muốn tôi giới thiệu thế nào trước cả đội?|Cứ gọi tôi là {name}, sau buổi tập tôi mời cả đội nước.|Nói với mọi người tôi sẵn sàng cho trận tới.|Ai muốn biết tôi thì cứ xem tôi đá.',
 'Có lệ tân binh phải đứng lên hát đấy. Chuẩn bị bài nào chưa?|Tôi hát câu đầu, cả đội hát cùng nhé!|Tôi sẽ hát nếu đội thắng trận tới.|Tôi đến đây để đá bóng, xin phép bỏ qua.',
 'Cậu mới đến, cần người dẫn đi xem sân tập không?|Có chứ, cho tôi làm quen với các anh chị hậu cần luôn nhé.|Cho tôi xem phòng phân tích băng hình trước nhé.|Tôi tự đi được, không cần ai đi cùng.'
 ],
 buddy:[
 'Tôi để dành chỗ cạnh cửa sổ trên xe rồi. Ngồi cùng không?|Quá tốt, kể tôi nghe mấy chuyện vui trong đội đi.|Được, mình xem lại trận trước trên đường nhé.|Tôi thích ngồi riêng nghe nhạc hơn.',
 'Có nhóm hay đi ăn sau buổi tập, tôi thêm cậu vào nhé?|Cho tôi vào với, bữa đầu để tôi mời nước.|Thêm tôi vào, rủ luôn mấy người tập thêm nhé.|Tôi muốn tách chuyện riêng khỏi công việc.',
 'Cậu đã biết đường tắt tới sân tập chưa?|Mai mình đi chung nhé, cảm ơn cậu.|Cho tôi xin vị trí, tôi muốn đến sớm tập thêm.|Tôi tự tìm đường được rồi.',
 'Ai cũng tò mò về cậu đấy, tối vào nhóm chat nhé?|Tôi sẽ vào chào từng người.|Tôi vào hỏi lịch tập ngày mai trước.|Tối nay tôi tắt máy, hẹn hôm khác.'
 ],
 rival:[
 'HLV vừa xếp chúng ta cùng vị trí. Cậu tính sao?|Cùng xem băng trận trước đi, mình sẽ học được nhiều từ nhau.|Tôi sẽ đặt mục tiêu điểm số cho lần ra sân tới.|Cứ chuẩn bị tinh thần ngồi dự bị đi.',
 'Chỉ có một suất cho hai người. Cậu muốn cạnh tranh thế nào?|Nhắc nhau sửa lỗi, ai chơi tốt hơn thì đá.|Cho tôi một trận để chứng minh mình xứng đáng.|Tôi nghĩ thầy đã có lựa chọn rồi, cậu hiểu chứ?',
 'Tôi chưa có ý định nhường chỗ đâu nhé.|Tôi cũng vậy, nhưng mình vẫn có thể giúp nhau.|Tôi nhận thử thách ở trận tới.|Tôi đâu cần cậu nhường.',
 'Mọi người cứ so sánh hai chúng ta. Cậu thấy sao?|Đừng để chuyện đó phá hỏng tình đồng đội.|Cứ để điểm trận tới của tôi lên tiếng.|Tôi thấy chẳng có gì để so sánh cả.'
 ],
 good:[
 'Trận vừa rồi cậu được {rating} điểm đấy! Bí quyết gì vậy?|Nhờ cả đội bọc lót tốt thôi.|Tôi đã luyện kỹ mấy tình huống đó.|Có những thứ không chỉ được đâu.',
 'Bên khán đài vẫn còn gọi tên cậu kìa.|Ra chào họ cùng tôi nhé!|Trận tới tôi muốn làm tốt hơn nữa.|Rồi mọi người sẽ quen thôi.',
 'Có thể gửi tôi đoạn video pha xử lý hôm nay không?|Mai mình xem chung, có cả đoạn cậu hỗ trợ tôi.|Tôi sẽ đánh dấu mấy chi tiết quan trọng.|Tự hỏi ban huấn luyện nhé.',
 'Đá thế này chắc cậu vui lắm nhỉ?|Tôi vui vì anh em hiểu ý nhau hơn rồi.|Tôi còn muốn giữ phong độ này cả tháng.|Tôi chỉ tiếc là có người vẫn nghi ngờ mình.'
 ],
 poor:[
 'Tôi thấy cậu im lặng từ lúc rời sân. Ổn không?|Hơi buồn, cảm ơn cậu đã hỏi.|Tôi muốn xem lại mấy pha hỏng ngay tối nay.|Cho tôi yên một lát đi.',
 '{rating} điểm không nói lên tất cả đâu. Mai tập cùng nhé?|Cảm ơn, giúp tôi nhìn lại vài tình huống với.|Mai tôi sẽ đến trước giờ tập.|Tôi tự lo được, cậu cứ tập phần mình.',
 'Đừng đọc bình luận tối nay. Nghỉ sớm đi.|Cảm ơn, có đồng đội nhắc vậy cũng đỡ nhiều.|Tôi sẽ ghi lại những gì cần sửa rồi ngủ.|Cậu cũng nghĩ lỗi tại tôi sao?',
 'Đừng để một trận khó khăn kéo cậu xuống nhé.|Tôi cần nghe câu này, cảm ơn cậu.|Tôi sẽ tìm lại phong độ ở trận tới.|Tôi không cần ai an ủi cả.'
 ],
 draw:[
 'Mình phối hợp hơi lệch nhịp. Có ý gì cho buổi tập tới không?|Thống nhất tín hiệu bằng tay nhé.|Tôi sẽ đề nghị thầy cho tập lại bài đó.|Cứ theo nhịp của tôi là được.',
 'Cả đội đang bàn lại tình huống cuối trận. Vào cùng chứ?|Chờ tôi với, tôi muốn nghe mọi người nhận xét.|Tôi sẽ mang video tới cho dễ phân tích.|Tôi không thích mổ xẻ mãi một pha bóng.',
 'Ngày mai cậu muốn tập gì cùng đội?|Tập phối hợp nhóm nhỏ nhé.|Tôi muốn tăng độ khó của bài đối kháng.|Tôi có giáo án riêng rồi.',
 'Sau trận này mình cần nói chuyện trên sân nhiều hơn nhỉ?|Ừ, cứ gọi tên tôi khi cần hỗ trợ.|Để tôi chủ động nhắc mọi người giữ cự ly.|Tôi cần tập trung, đừng gọi liên tục.'
 ]
}

const roomEnglish={
 captain:[
 'Welcome to {club}! We’re having lunch. Where do you want to sit?|I’ll get to know the younger lads first.|Can I join the senior players and talk tactics?|I need a quiet lunch today.',
 'How should I introduce you to the squad?|Just call me {name}. Drinks are on me after training.|Tell them I’m ready for the next match.|They can watch me play and find out.',
 'New signings usually sing for the team. Got a song ready?|I’ll start if you all join in!|I’ll sing after our next win.|I came here to play football. Count me out.',
 'Need a tour of the training ground?|Yes, introduce me to the staff too!|Can we start in the video room?|I can find my own way around.'
 ],
 buddy:[
 'Saved you a window seat on the bus. Coming?|Brilliant. Tell me a few stories about the squad.|Sure, let’s watch the last game together.|I’d rather sit alone with my headphones.',
 'A few of us get dinner after training. Want in?|Absolutely, first round is on me.|Sure, let’s invite the lads staying late to train too.|I like to keep work and home separate.',
 'Know the shortcut to training yet?|Show me tomorrow? Thanks!|Send me the route. I want to get there early.|I can figure it out.',
 'Everyone’s asking about you. Join the group chat tonight?|I’ll drop in and say hi to everyone.|I’ll ask about tomorrow’s session first.|My phone’s staying off tonight.'
 ],
 rival:[
 'Coach has us down for the same position. What do you reckon?|Let’s review some clips and learn from each other.|I’ll set a rating target for my next appearance.|Better get used to the bench.',
 'Two of us, one spot. How do we handle this?|Help each other improve and let the best player start.|Give me one game to prove myself.|I think the boss has already decided, don’t you?',
 'I’m not giving up my place easily.|Neither am I. We can still help each other.|Challenge accepted. Watch my next match.|I won’t need you to.',
 'Everyone keeps comparing us. Does it bother you?|Only if we let it get between us.|Let my next rating do the talking.|I don’t think there’s much to compare.'
 ],
 good:[
 'A {rating} today! What’s your secret?|You all covered for me brilliantly.|I’ve practised those situations for weeks.|Some things can’t be taught.',
 'They’re still chanting your name outside.|Come thank the fans with me!|I want to do even better next time.|They’ll get used to it.',
 'Can you send me that clip from today?|Let’s watch it together. You helped me there too.|I’ll mark a few things to look out for.|Ask the analysts yourself.',
 'You must be buzzing after that display.|I’m glad we’re reading each other better.|I want to keep this up all month.|I wonder what the doubters have to say now.'
 ],
 poor:[
 'You’ve been quiet since the whistle. You OK?|A bit down. Thanks for asking.|I want to review my mistakes tonight.|Just give me some space.',
 'A {rating} doesn’t tell the whole story. Train together tomorrow?|Thanks. Can you help me go over a few plays?|I’ll be there early.|I can handle my own training.',
 'Stay off social media tonight. Get some rest.|Thanks for looking out for me.|I’ll write down what to work on and call it a night.|Do you think it was my fault too?',
 'Don’t let one tough game get to you.|I needed to hear that. Thanks.|I’ll bounce back next match.|I don’t need a pep talk.'
 ],
 draw:[
 'Our timing was a bit off. Ideas for training?|Let’s agree on some hand signals.|I’ll ask the boss to run that drill again.|Just follow my lead.',
 'We’re talking about that last play. Joining us?|Wait for me. I want to hear everyone’s take.|I’ll bring the footage.|I’m done talking about it.',
 'What should we work on tomorrow?|Small group drills together.|I’d turn up the intensity in the practice game.|I’ve got my own routine.',
 'We need to talk more on the pitch, right?|Call my name whenever you need help.|I’ll remind everyone to keep our shape.|I need to focus. Don’t keep shouting.'
 ]
}
