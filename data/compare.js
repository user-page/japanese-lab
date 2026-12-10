window.COMPARE = [
{id:"cmp-younisuru-kotonisuru",lv:"N3",title:"〜ようにする vs 〜ことにする",
items:["〜ようにする","〜ことにする"],
rows:[
{k:"Nghĩa cốt lõi",v:["Cố gắng / lưu ý để đạt được trạng thái đó","Quyết định dứt khoát sẽ làm"]},
{k:"Mức độ thực hiện",v:["Nỗ lực hướng tới, có thể chưa đạt 100%","Đã quyết, sẽ thực hiện"]},
{k:"Thể tiếp diễn",v:["〜ようにしている = đang duy trì nỗ lực","〜ことにしている = thói quen đã thành nếp"]},
{k:"Đi với động từ",v:["Cả ý chí và vô ý chí (忘れないようにする)","Chỉ động từ ý chí"]},
{k:"Hành động một lần",v:["Không tự nhiên","Rất tự nhiên"]}],
decide:"Hỏi: đây là MỘT quyết định cụ thể (→ことにする) hay một NỖ LỰC lặp lại hướng tới trạng thái mong muốn (→ようにする)? Việc một lần, có mốc thời gian rõ ràng luôn chọn ことにする.",
wrong:[
{bad:"明日、病院へ行くようにします。",good:"明日、病院へ行くことにします。",why:"Việc cụ thể một lần vào ngày mai → quyết định, không phải nỗ lực lặp lại."},
{bad:"毎日野菜を食べることにしています。（mới bắt đầu cố gắng）",good:"毎日野菜を食べるようにしています。",why:"Nếu chưa chắc làm được mọi ngày, chỉ là nỗ lực → ようにしている. ことにしている hàm ý nếp đã cố định."},
{bad:"忘れないことにしてください。",good:"忘れないようにしてください。",why:"忘れない là trạng thái không chủ động quyết định được → ようにする."}],
quiz:[
{q:"エレベーターを使わないで、階段を使う（　）います。",o:["ようにして","ことにして","ようになって","ことになって"],a:0,e:"Nỗ lực vì sức khỏe, duy trì liên tục → ようにしている."},
{q:"来週から新しいジムに通う（　）しました。",o:["ように","ことに","ために","ものに"],a:1,e:"Quyết định cụ thể bắt đầu từ tuần sau → ことにしました."}]},

{id:"cmp-rashii-youda-mitaida",lv:"N3",title:"〜らしい vs 〜ようだ vs 〜みたいだ",
items:["〜らしい","〜ようだ","〜みたいだ"],
rows:[
{k:"Căn cứ suy đoán",v:["Thông tin NGHE/ĐỌC từ bên ngoài","Quan sát, cảm nhận TRỰC TIẾP của người nói","Quan sát trực tiếp (bản nói)"]},
{k:"Trách nhiệm người nói",v:["Thấp – giữ khoảng cách, 'nghe nói'","Cao – tự mình phán đoán","Cao – tự mình phán đoán"]},
{k:"Độ trang trọng",v:["Trung tính","Trang trọng, dùng được văn viết","Thân mật, hội thoại"]},
{k:"Nghĩa khác",v:["名詞＋らしい = đúng chất ~ (男らしい)","Ví von: 〜のようだ","Ví von: 〜みたいだ"]},
{k:"Nối danh từ",v:["学生らしい","学生のようだ","学生みたいだ"]}],
decide:"Hỏi: thông tin từ ĐÂU? Nghe người khác/ báo đài → らしい. Tự mình nhìn thấy dấu hiệu → ようだ (trang trọng) hoặc みたいだ (thân mật). Nói về bản chất điển hình của danh từ → らしい.",
wrong:[
{bad:"（会議の報告で）この数字は間違っているみたいです。",good:"この数字は間違っているようです。",why:"Bối cảnh công việc trang trọng không dùng みたい."},
{bad:"私は風邪をひいたらしい。（mình tự cảm thấy）",good:"私は風邪をひいたようだ／みたいだ。",why:"Cảm nhận trực tiếp của bản thân không dùng らしい (trừ khi nghe bác sĩ nói)."},
{bad:"彼は学生なようだ。",good:"彼は学生のようだ。",why:"Danh từ nối với ようだ phải qua の."}],
quiz:[
{q:"天気予報では、午後から雨が降る（　）です。",o:["らしい","ような","みたいな","そう"],a:0,e:"Thông tin từ dự báo (nguồn bên ngoài) → らしい."},
{q:"地面が濡れている。夜中に雨が降った（　）だ。",o:["らしい","よう","そう","こと"],a:1,e:"Tự mình nhìn thấy bằng chứng → ようだ."}]},

{id:"cmp-tameni-younni",lv:"N3",title:"〜ために vs 〜ように (mục đích)",
items:["〜ために","〜ように"],
rows:[
{k:"Loại động từ phía trước",v:["Động từ Ý CHÍ (行く、買う、合格する)","Động từ VÔ Ý CHÍ / khả năng / phủ định (分かる、できる、忘れない)"]},
{k:"Chủ ngữ hai vế",v:["Phải GIỐNG nhau","Có thể KHÁC nhau"]},
{k:"Sắc thái",v:["Mục đích chủ động, có kế hoạch","Mong muốn đạt tới trạng thái"]},
{k:"Nối danh từ",v:["名詞＋のために (家族のために)","Không nối trực tiếp danh từ"]},
{k:"Nghĩa phụ",v:["Cũng dùng chỉ nguyên nhân (大雨のために)","Không có nghĩa nguyên nhân"]}],
decide:"Hỏi: động từ trước đó mình có CHỦ ĐỘNG làm được không? 合格する／できる／見える／忘れない là ngoài tầm kiểm soát trực tiếp → ように. Nếu chủ động và cùng chủ ngữ → ために.",
wrong:[
{bad:"日本語が上手になるために、毎日練習する。",good:"日本語が上手になるように、毎日練習する。",why:"上手になる là kết quả không chủ động quyết định → ように."},
{bad:"子どもが勉強するために、静かにした。",good:"子どもが勉強するように、静かにした。",why:"Chủ ngữ hai vế khác nhau (con / tôi) → ように."},
{bad:"風邪をひかないために、マスクをする。",good:"風邪をひかないように、マスクをする。",why:"Mục đích dạng phủ định → ように."}],
quiz:[
{q:"後ろの席からもよく見える（　）、字を大きく書いた。",o:["ように","ために","ことに","うえに"],a:0,e:"見える là động từ vô ý chí → ように."},
{q:"留学する（　）、アルバイトをしている。",o:["ように","ために","ことに","ばかりに"],a:1,e:"留学する là ý chí, cùng chủ ngữ → ために."}]},

{id:"cmp-nitaishite-nitsuite",lv:"N3",title:"〜に対して vs 〜について",
items:["〜に対して","〜について"],
rows:[
{k:"Nghĩa cốt lõi",v:["Hướng THÁI ĐỘ, HÀNH ĐỘNG tới đối tượng","Nêu CHỦ ĐỀ của lời nói, nghiên cứu"]},
{k:"Động từ đi kèm",v:["厳しい、親切だ、反対する、答える、抗議する","話す、書く、調べる、研究する、考える"]},
{k:"Nghĩa phụ",v:["Đối lập hai sự việc (〜のに対して)","Không có"]},
{k:"Dạng trang trọng",v:["に対する＋名詞","に関して／に関する＋名詞"]}],
decide:"Hỏi: mình đang NÓI VỀ nó (→について) hay đang PHẢN ỨNG/ cư xử VỚI nó (→に対して)? Nếu sau đó là động từ ngôn ngữ/tư duy thì chọn について.",
wrong:[
{bad:"日本文化に対して研究しています。",good:"日本文化について研究しています。",why:"研究する là động từ tư duy, văn hóa là chủ đề → について."},
{bad:"お客様について丁寧に対応する。",good:"お客様に対して丁寧に対応する。",why:"Thái độ hướng tới khách hàng → に対して."}],
quiz:[
{q:"学生の質問（　）、先生は丁寧に答えた。",o:["について","に対して","によって","にとって"],a:1,e:"Phản ứng (trả lời) hướng tới câu hỏi → に対して."},
{q:"この問題（　）、もっと調べる必要がある。",o:["について","に対して","にとって","において"],a:0,e:"調べる + chủ đề → について."}]},

{id:"cmp-monono-nimokakawarazu",lv:"N2",title:"〜ものの vs 〜にもかかわらず",
items:["〜ものの","〜にもかかわらず"],
rows:[
{k:"Trọng tâm",v:["Thừa nhận A nhưng kết quả chưa trọn vẹn","A đáng lẽ dẫn tới B, nhưng thực tế ngược hẳn"]},
{k:"Sắc thái",v:["Nhẹ, mang tính tự nhận xét, do dự","Mạnh, nhấn mạnh sự nghịch lý khách quan"]},
{k:"Vế sau thường là",v:["Trạng thái chưa đạt, chưa chắc chắn","Sự kiện đã xảy ra trái kỳ vọng"]},
{k:"Nối danh từ",v:["名詞＋である＋ものの","名詞＋にもかかわらず (trực tiếp)"]},
{k:"Độ trang trọng",v:["Văn viết","Văn viết rất trang trọng, báo chí"]}],
decide:"Nếu câu nhấn mạnh 'dù A xảy ra, B vẫn xảy ra trái mong đợi' và A là điều kiện bất lợi rõ rệt (thời tiết xấu, nỗ lực nhiều) → にもかかわらず. Nếu chỉ là 'tuy A nhưng tình trạng vẫn lưng chừng' → ものの.",
wrong:[
{bad:"大雨のものの、試合は行われた。",good:"大雨にもかかわらず、試合は行われた。",why:"Danh từ nối trực tiếp chỉ có にもかかわらず; ものの cần である."},
{bad:"明日雨が降るものの、出かけます。",good:"明日雨が降っても、出かけます。",why:"ものの chỉ dùng cho sự thật đã xảy ra, không dùng cho giả định tương lai."}],
quiz:[
{q:"説明書を読んだ（　）、使い方がよく分からない。",o:["ものの","にもかかわらず","どころか","ばかりか"],a:0,e:"Tuy đã làm nhưng kết quả lưng chừng → ものの."},
{q:"厳しい寒さ（　）、多くの参加者が集まった。",o:["ものの","にもかかわらず","にしては","ながら"],a:1,e:"Danh từ + nghịch lý mạnh, khách quan → にもかかわらず."}]},

{id:"cmp-wakedehanai-tohakagiranai",lv:"N2",title:"〜わけではない vs 〜とは限らない",
items:["〜わけではない","〜とは限らない"],
rows:[
{k:"Phủ định cái gì",v:["Suy luận/ hiểu lầm trong ngữ cảnh CỤ THỂ trước mắt","Một QUY LUẬT, nhận định chung được coi là đương nhiên"]},
{k:"Hay đi với",v:["別に、特に、全部が〜","必ずしも、いつも、誰でも"]},
{k:"Ví dụ điển hình",v:["嫌いなわけではない (không phải tôi ghét đâu)","高いものがいいとは限らない (đồ đắt chưa chắc tốt)"]},
{k:"Tính khái quát",v:["Riêng tình huống đang nói","Quy luật áp dụng cho nhiều trường hợp"]}],
decide:"Nếu câu trước có một khái quát kiểu 'ai cũng…, cứ … là …' thì phủ định bằng とは限らない. Nếu đang đính chính hiểu lầm về chính mình/ tình huống này thì dùng わけではない.",
wrong:[
{bad:"お金があれば幸せになれるわけがない。",good:"お金があれば幸せになれるとは限らない。",why:"Ý muốn nói 'chưa chắc', không phải 'hoàn toàn không thể' → とは限らない (わけがない là phủ định tuyệt đối)."},
{bad:"毎日残業するとは限りません。（nói về lịch làm của chính mình）",good:"毎日残業しているわけではありません。",why:"Đính chính hiểu lầm về tình huống cụ thể của bản thân → わけではない."}],
quiz:[
{q:"日本人なら誰でも敬語が完璧だ（　）。",o:["わけではない","とは限らない","わけにはいかない","どころではない"],a:1,e:"Phủ định quy luật chung '誰でも' → とは限らない (わけではない cũng tạm được nhưng với 誰でも thì とは限らない chuẩn hơn)."},
{q:"別に怒っている（　）。ただ疲れているだけです。",o:["わけではない","とは限らない","はずがない","ものではない"],a:0,e:"Đính chính hiểu lầm tình huống cụ thể, có 別に → わけではない."}]},

{id:"cmp-kanenai-kaneru",lv:"N2",title:"〜かねない vs 〜かねる",
items:["〜かねない","〜かねる"],
rows:[
{k:"Nghĩa",v:["CÓ THỂ xảy ra (điều xấu)","KHÔNG THỂ làm (lịch sự)"]},
{k:"Sắc thái",v:["Cảnh báo, lo ngại","Từ chối khéo léo"]},
{k:"Chủ ngữ",v:["Sự việc, hành vi nguy hiểm","Người nói / phía công ty"]},
{k:"Ngữ cảnh",v:["Bình luận rủi ro, an toàn","Dịch vụ khách hàng, email công việc"]},
{k:"Kết hợp phổ biến",v:["事故を起こしかねない、誤解を招きかねない","お答えしかねます、賛成しかねます"]}],
decide:"Hai mẫu gần giống hình thức nhưng NGƯỢC nghĩa. Nhìn chủ ngữ: nếu là hành vi nguy hiểm sinh ra hậu quả → かねない. Nếu là người nói đang từ chối lịch sự → かねる/かねます.",
wrong:[
{bad:"そのご要望はお受けしかねないです。",good:"そのご要望はお受けしかねます。",why:"Muốn nói 'không thể tiếp nhận' → かねます. かねない sẽ thành 'có thể sẽ tiếp nhận (điều xấu)'."},
{bad:"この方法では失敗しかねます。",good:"この方法では失敗しかねません。",why:"Cảnh báo nguy cơ thất bại → かねない (phủ định của nó là かねません)."}],
quiz:[
{q:"その発言は誤解を招き（　）ので、気をつけてください。",o:["かねない","かねる","かねます","かねました"],a:0,e:"Nguy cơ dẫn đến hiểu lầm → かねない."},
{q:"申し訳ございませんが、個別の対応はいたし（　）。",o:["かねません","かねます","かねないです","かねております"],a:1,e:"Từ chối lịch sự → いたしかねます."}]},

{id:"cmp-nimotozuite-wofumaete-nisokushite",lv:"N1",title:"〜に基づいて vs 〜を踏まえて vs 〜に即して",
items:["〜に基づいて","〜を踏まえて","〜に即して"],
rows:[
{k:"Quan hệ với đối tượng",v:["Lấy làm CƠ SỞ xuất phát","Đã CÂN NHẮC kỹ rồi mới làm","BÁM SÁT, điều chỉnh cho khớp"]},
{k:"Đối tượng điển hình",v:["データ、法律、事実、規則","意見、反省、結果、経験","現実、実情、時代、法律"]},
{k:"Hình ảnh",v:["Nền móng của tòa nhà","Hành trang mang theo khi bước tiếp","Khuôn mẫu áp sát đối tượng"]},
{k:"Hay xuất hiện ở",v:["Nghiên cứu, pháp lý","Họp, báo cáo cải tiến","Hành chính, chính sách"]}],
decide:"Nếu nhấn mạnh 'xuất phát từ dữ liệu/ luật' → に基づいて. Nếu nhấn mạnh 'đã tiếp thu ý kiến/ kinh nghiệm rồi mới hành động' → を踏まえて. Nếu nhấn mạnh 'làm cho khớp với thực tế hiện nay' → に即して.",
wrong:[
{bad:"皆様のご意見に基づいて、デザインを変えました。",good:"皆様のご意見を踏まえて、デザインを変えました。",why:"Ý kiến là thứ được cân nhắc, không phải căn cứ dữ liệu cứng → を踏まえて tự nhiên hơn."},
{bad:"時代に基づいた教育が必要だ。",good:"時代に即した教育が必要だ。",why:"Bám sát thực tế thời đại → に即した."}],
quiz:[
{q:"統計データ（　）、来年度の予算を組んだ。",o:["に基づいて","を踏まえて","に即して","をめぐって"],a:0,e:"Dữ liệu thống kê là căn cứ gốc → に基づいて."},
{q:"前回の失敗（　）、手順を見直した。",o:["に基づいて","を踏まえて","に即して","にひきかえ"],a:1,e:"Rút kinh nghiệm rồi hành động → を踏まえて."}]},

{id:"cmp-mamire-darake-zukume",lv:"N1",title:"〜まみれ vs 〜だらけ vs 〜ずくめ",
items:["〜まみれ","〜だらけ","〜ずくめ"],
rows:[
{k:"Nghĩa",v:["Dính đầy chất bẩn trên BỀ MẶT","Có RẤT NHIỀU, rải rác khắp nơi","TOÀN LÀ cùng một loại sự việc"]},
{k:"Đối tượng",v:["Chất lỏng/ bột bẩn: 泥、血、汗、ほこり、油 (và 借金)","Vật thể/ sự việc tiêu cực: 間違い、ごみ、傷、借金、人","いいこと、記録、黒、ごちそう"]},
{k:"Sắc thái",v:["Tiêu cực, bẩn","Tiêu cực, phiền toái","Trung tính / tích cực"]},
{k:"Cách dùng",v:["泥まみれになる","間違いだらけだ","いいことずくめだ"]}],
decide:"Chất bẩn bám bề mặt → まみれ. Nhiều thứ rải rác (lỗi, rác, vết xước) → だらけ. Chuỗi sự việc cùng loại, đặc biệt là việc tốt hay màu sắc → ずくめ.",
wrong:[
{bad:"この書類は間違いまみれだ。",good:"この書類は間違いだらけだ。",why:"Lỗi không phải chất bẩn bám bề mặt → だらけ."},
{bad:"今年はいいことだらけだった。",good:"今年はいいことずくめだった。",why:"だらけ mang sắc thái tiêu cực, không hợp với việc tốt → ずくめ."}],
quiz:[
{q:"工事現場から戻った父は、ほこり（　）だった。",o:["まみれ","だらけ","ずくめ","がち"],a:0,e:"Bụi bám đầy người → ほこりまみれ."},
{q:"昇進も結婚も決まり、今年はいいこと（　）だ。",o:["まみれ","だらけ","ずくめ","ぎみ"],a:2,e:"Chuỗi việc tốt → いいことずくめ."}]},

{id:"cmp-okagede-seide-tameni",lv:"N3",title:"〜おかげで vs 〜せいで vs 〜ために (nguyên nhân)",
items:["〜おかげで","〜せいで","〜ために"],
rows:[
{k:"Kết quả",v:["TỐT","XẤU","Trung tính (thường xấu)"]},
{k:"Cảm xúc người nói",v:["Biết ơn","Trách móc, đổ lỗi","Khách quan, không cảm xúc"]},
{k:"Ngữ cảnh",v:["Hội thoại, cảm ơn","Hội thoại, phàn nàn","Văn viết, thông báo, bản tin"]},
{k:"Mỉa mai",v:["Có thể dùng mỉa mai","Không","Không"]}],
decide:"Xem kết quả tốt hay xấu, và người nói có muốn thể hiện cảm xúc hay không. Trong thông báo chính thức (bản tin tàu chậm, hủy sự kiện) luôn chọn ために／により.",
wrong:[
{bad:"（アナウンスで）事故のせいで、電車が遅れております。",good:"事故のため、電車が遅れております。",why:"Thông báo công cộng cần giọng khách quan → ため/により."},
{bad:"台風のおかげで旅行が中止になった。",good:"台風のせいで旅行が中止になった。",why:"Kết quả xấu, không có ý mỉa mai → せいで."}],
quiz:[
{q:"（駅のアナウンス）大雪の（　）、一部の列車に遅れが出ております。",o:["おかげで","せいで","ため","くせに"],a:2,e:"Thông báo chính thức, khách quan → ため."},
{q:"先輩が手伝ってくれた（　）、締め切りに間に合った。",o:["おかげで","せいで","ために","わりに"],a:0,e:"Kết quả tốt + biết ơn → おかげで."}]}
];
