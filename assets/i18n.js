// 접속자 언어(한국어·영어·일본어·중국어)에 맞춰 화면 문구를 바꿉니다.
const DICT = {
 "본문으로 건너뛰기": [
  "Skip to content",
  "本文へスキップ",
  "跳到正文"
 ],
 "바로 써 보기": [
  "Try it now",
  "すぐ試す",
  "立即体验"
 ],
 "개발 & 연구": [
  "Development & Research",
  "開発＆研究",
  "开发与研究"
 ],
 "걸어온 길": [
  "The road so far",
  "歩んできた道",
  "走过的路"
 ],
 "연락": [
  "Contact",
  "連絡",
  "联系"
 ],
 "세상에 필요한 것을 코드에서 찾습니다.": [
  "Finding what the world needs, in code.",
  "世界に必要なものを、コードの中に見つけます。",
  "在代码中寻找世界所需之物。"
 ],
 "제주에서 앱과 게임, 로봇을 만듭니다. 벌집 칸마다 직접 만든 것이 하나씩 들어 있습니다.": [
  "I build apps, games and robots in Jeju. Each honeycomb cell holds something I made.",
  "済州でアプリやゲーム、ロボットを作っています。蜂の巣の各セルに、手作りの作品が一つずつ入っています。",
  "我在济州制作应用、游戏和机器人。蜂巢的每个格子里都有一件我亲手做的作品。"
 ],
 "바로 열기": [
  "Open now",
  "今すぐ開く",
  "立即打开"
 ],
 "내려받기": [
  "Download",
  "ダウンロード",
  "下载"
 ],
 "벌집으로 돌아가기": [
  "Back to the honeycomb",
  "蜂の巣に戻る",
  "回到蜂巢"
 ],
 "칸을 누르면 가까이 보이고, 끌면 돌아갑니다. 땅을 클릭하면 동물 친구가 걸어오고, 더블클릭하면 뛰어요. 동물 친구를 누르거나 Enter를 치면 간지러워합니다. ↑↓ 키로 이동해요.": [
  "Tap a cell to zoom in, drag to spin it. Click the ground and your animal friend walks over; double-click and it runs. Click the animal or press Enter to tickle it. Use ↑↓ to move.",
  "セルを押すと近くに見え、ドラッグで回ります。地面をクリックすると動物の友だちが歩いてきて、ダブルクリックで走ります。動物を押すかEnterでくすぐれます。↑↓キーで移動します。",
  "点击格子可放大，拖动可旋转。点击地面，动物朋友会走过来；双击则会跑。点击动物或按 Enter 可以挠它痒痒。用 ↑↓ 键移动。"
 ],
 "설치 없이 브라우저에서 열립니다.": [
  "Opens in your browser, no install needed.",
  "インストール不要で、ブラウザで開きます。",
  "无需安装，在浏览器中直接打开。"
 ],
 "그림아 움직여라": [
  "Draw, Come to Life!",
  "絵よ、動け！",
  "图画，动起来！"
 ],
 "종이에 그린 캐릭터를 사진으로 찍거나 화면에 직접 그리면, 3D로 살아나 걷고 뛰고 춤춥니다. 그림은 사용하는 기기 안에서만 처리됩니다.": [
  "Photograph a character you drew on paper, or draw right on screen, and it comes alive in 3D — walking, running and dancing. Drawings are processed only on your device.",
  "紙に描いたキャラクターを写真に撮るか、画面に直接描くと、3Dで生き返って歩き、走り、踊ります。絵はお使いの端末の中だけで処理されます。",
  "把画在纸上的角色拍照，或直接在屏幕上画，它就会以3D活过来——走路、奔跑、跳舞。图画只在你的设备上处理。"
 ],
 "저장소": [
  "Repository",
  "リポジトリ",
  "仓库"
 ],
 "제주 도로 상황": [
  "Jeju Road Conditions",
  "済州の道路状況",
  "济州道路状况"
 ],
 "눈 오는 날 어느 길이 막혔는지 지도에서 확인합니다. 소형·대형 차량 통제와 날씨, CCTV를 함께 보여 주는 비공식 페이지입니다.": [
  "See which roads are closed on snowy days. An unofficial page showing vehicle restrictions, weather and CCTV together.",
  "雪の日にどの道が通行止めか地図で確認できます。小型・大型車両の規制と天気、CCTVを一緒に見せる非公式ページです。",
  "下雪天查看哪些道路封闭。这是一个非官方页面，同时显示车辆管制、天气和监控画面。"
 ],
 "소스 코드": [
  "Source code",
  "ソースコード",
  "源代码"
 ],
 "아이가 미션을 해내면 보호자가 별을 줍니다. 그 별을 먹여 동물 친구를 키우는 3D 육성 게임 프로토타입입니다.": [
  "When a child completes a mission, a guardian gives a star. Feed those stars to raise an animal friend in this 3D raising-game prototype.",
  "子どもがミッションを達成すると保護者が星をくれます。その星を食べさせて動物の友だちを育てる3D育成ゲームのプロトタイプです。",
  "孩子完成任务后，家长会给一颗星。喂星星养大动物朋友的3D养成游戏原型。"
 ],
 "래틀배틀 · 래틀 코딩 스쿨": [
  "RattleBattle · Rattle Coding School",
  "ラトルバトル・ラトルコーディングスクール",
  "响尾蛇大战 · 编程学校"
 ],
 "태엽 방울뱀으로 싸우는 3D 배틀 게임과, 코드로 로봇을 움직이며 30단계로 배우는 코딩 게임입니다.": [
  "A 3D battle game with wind-up rattlesnakes, and a coding game where you move a robot with code through 30 stages.",
  "ゼンマイのガラガラヘビで戦う3Dバトルゲームと、コードでロボットを動かしながら30ステージで学ぶコーディングゲームです。",
  "用发条响尾蛇战斗的3D对战游戏，以及用代码操控机器人、共30关的编程游戏。"
 ],
 "나무 퍼팅 로봇": [
  "Wooden Putting Robot",
  "木のパッティングロボット",
  "木质推杆机器人"
 ],
 "나무로 만드는 골프 퍼팅 로봇을 3D로 돌려 보고, 구동 방식을 바꿔 가며 퍼팅을 시뮬레이션합니다.": [
  "Rotate a wooden golf-putting robot in 3D and simulate putts with different drive mechanisms.",
  "木で作るゴルフパッティングロボットを3Dで回して見て、駆動方式を変えながらパッティングをシミュレーションします。",
  "以3D旋转查看木质高尔夫推杆机器人，并切换驱动方式模拟推杆。"
 ],
 "비공개 개발 중": [
  "In private development",
  "非公開で開発中",
  "非公开开发中"
 ],
 "말이 지나치게 빠르거나 불규칙해지는 속화증을 위한 안드로이드 앱입니다.": [
  "An Android app for cluttering — speech that becomes excessively fast or irregular.",
  "話し方が速すぎたり不規則になったりするクラタリングのためのAndroidアプリです。",
  "一款针对迅吃（语速过快或不规则）的安卓应用。"
 ],
 "말더듬과 달리 잘 알려져 있지 않아, 자신이 해당되는지조차 모르는 경우가 많습니다. 국제 문헌 260여 건을 정리해 설계의 근거로 삼았고, 말속도와 함께 리듬의 불규칙성을 측정합니다.": [
  "Unlike stuttering, cluttering is little known, so many people don't even realise it applies to them. Designed from a review of over 260 international papers, it measures rhythm irregularity along with speech rate.",
  "吃音と違いよく知られていないため、自分が当てはまることすら知らない場合が多いです。国際文献260件あまりを整理して設計の根拠とし、話速とともにリズムの不規則性を測定します。",
  "与口吃不同，迅吃鲜为人知，许多人甚至不知道自己有此问题。本应用基于260多篇国际文献设计，同时测量语速与节奏的不规则性。"
 ],
 "두드리기": [
  "Tap",
  "タップ",
  "敲击"
 ],
 "버튼을 일정한 박자로 두드려 보세요. 말의 리듬도 이렇게 간격으로 볼 수 있습니다.": [
  "Try tapping the button at a steady beat. Speech rhythm can be seen in intervals like this, too.",
  "ボタンを一定の拍子で叩いてみてください。言葉のリズムもこのように間隔で見ることができます。",
  "试着以稳定的节拍敲击按钮。说话的节奏也可以这样用间隔来观察。"
 ],
 "재미로 해 보는 놀이이며 진단이 아닙니다. 기록은 저장하지 않습니다.": [
  "This is just for fun, not a diagnosis. Nothing is recorded.",
  "遊びであり、診断ではありません。記録は保存しません。",
  "这只是趣味游戏，不是诊断。不会保存记录。"
 ],
 "생활, 교육을 위한 SW를 직접 만듭니다. 이젠 AI가 있어서 더 꿈꿀 수 있어요.": [
  "I build software for life and education myself. Now, with AI, I can dream bigger.",
  "生活と教育のためのソフトウェアを自分で作ります。今はAIがあるから、もっと夢を見られます。",
  "我亲手开发用于生活和教育的软件。如今有了AI，可以做更大的梦。"
 ],
 "성장일기": [
  "Growth Diary",
  "成長日記",
  "成长日记"
 ],
 "초개별화 맞춤교육을 위한 AI 도우미": [
  "An AI helper for hyper-personalised education",
  "超個別化教育のためのAIアシスタント",
  "用于超个性化教育的AI助手"
 ],
 "Windows 설치 파일": [
  "Windows installer",
  "Windowsインストーラー",
  "Windows安装文件"
 ],
 "설치 파일 내려받기": [
  "Download installer",
  "インストーラーをダウンロード",
  "下载安装文件"
 ],
 "초등 교육과정 MCP": [
  "Elementary Curriculum MCP",
  "小学校教育課程MCP",
  "小学课程MCP"
 ],
 "AI가 2022 개정 교육과정 성취기준 2,182개를 고시 원문으로 찾아 답하게 하는 서버": [
  "A server that lets AI answer from the original text of 2,182 achievement standards in Korea's 2022 revised curriculum",
  "AIが2022年改訂教育課程の達成基準2,182個を告示原文で探して答えられるようにするサーバー",
  "让AI根据2022年修订课程2,182条成就标准的原文来回答的服务器"
 ],
 "햄스터봇 AI 로봇축구": [
  "HamsterBot AI Robot Soccer",
  "ハムスターボットAIロボットサッカー",
  "仓鼠机器人AI足球"
 ],
 "천장 카메라로 경기장을 보며 햄스터봇 2대가 사람과 축구를 하는 프로그램": [
  "Two HamsterBots play soccer against a person, watching the field through a ceiling camera",
  "天井カメラで競技場を見ながら、ハムスターボット2台が人とサッカーをするプログラム",
  "两台仓鼠机器人通过天花板摄像头观看球场，与人踢足球的程序"
 ],
 "사탕뽑기 로봇": [
  "Candy Crane Robot",
  "キャンディクレーンロボット",
  "糖果抓取机器人"
 ],
 "웹캠 앞 손동작으로 아두이노 크레인을 조종하는 프로그램": [
  "Control an Arduino crane with hand gestures in front of a webcam",
  "ウェブカメラの前で手の動きでArduinoクレーンを操縦するプログラム",
  "在网络摄像头前用手势操控Arduino起重机的程序"
 ],
 "매번 같은 아이가 같은 자리에 서지 않도록 축구 포지션을 뽑아 주는 앱": [
  "An app that draws soccer positions so the same child doesn't always stand in the same place",
  "毎回同じ子が同じ場所に立たないよう、サッカーのポジションを抽選するアプリ",
  "抽签决定足球位置，避免同一个孩子总是站在同一位置的应用"
 ],
 "학급 선거": [
  "Class Election",
  "学級選挙",
  "班级选举"
 ],
 "교실에서 쓰는 디지털 선거 앱": [
  "A digital election app for the classroom",
  "教室で使うデジタル選挙アプリ",
  "教室里使用的数字选举应用"
 ],
 "실행 파일 내려받기": [
  "Download executable",
  "実行ファイルをダウンロード",
  "下载可执行文件"
 ],
 "제주교육용 패들렛": [
  "Padlet for Jeju Education",
  "済州教育用Padlet",
  "济州教育用Padlet"
 ],
 "제주교육 AI 플랫폼": [
  "Jeju Education AI Platform",
  "済州教育AIプラットフォーム",
  "济州教育AI平台"
 ],
 "제주교육을 위한 AI 플랫폼 테스트 버전": [
  "A test version of an AI platform for Jeju education",
  "済州教育のためのAIプラットフォームのテスト版",
  "济州教育AI平台测试版"
 ],
 "문해력 향상 웹앱": [
  "Literacy Web App",
  "リテラシー向上ウェブアプリ",
  "读写能力提升网页应用"
 ],
 "웹": [
  "Web",
  "ウェブ",
  "网页"
 ],
 "여러 엑셀 파일을 하나로 합치는 프로그램": [
  "A program that merges multiple Excel files into one",
  "複数のExcelファイルを一つにまとめるプログラム",
  "把多个Excel文件合并为一个的程序"
 ],
 "코드를 통해 세상을 새롭게 봅니다.": [
  "Seeing the world anew through code.",
  "コードを通して世界を新しく見ます。",
  "通过代码重新看世界。"
 ],
 "별명 ‘돼지감자’를 영어로 옮겨 주소로 쓴 홈페이지입니다.": [
  "This homepage takes its address from my nickname, 'Pig Potato', translated into English.",
  "ニックネーム「돼지감자（豚ジャガイモ）」を英語に訳してアドレスにしたホームページです。",
  "这个主页的地址来自我的昵称“猪土豆”的英文翻译。"
 ],
 "‘메이커를 위한 컴퓨팅’을 내걸고 컴퓨터 과학 이야기, 코딩, 메이킹을 나눴습니다. 벌집 한가운데 로봇이 이때 그린 캐릭터입니다.": [
  "Under the banner of 'Computing for Makers', I shared computer science stories, coding and making. The robot at the centre of the honeycomb is a character drawn back then.",
  "「メーカーのためのコンピューティング」を掲げ、コンピュータ科学の話、コーディング、メイキングを分かち合いました。蜂の巣の真ん中のロボットはこの頃描いたキャラクターです。",
  "以“为创客的计算”为旗帜，分享计算机科学故事、编程与制作。蜂巢中央的机器人是那时画的角色。"
 ],
 "창의컴퓨팅연구회 활동입니다. 2012년부터 2014년 1월까지 다섯 기에 걸쳐 도내 초등학생과 스크래치, 알고리즘을 배웠습니다.": [
  "Creative Computing Research Society activities. From 2012 to January 2014, over five cohorts, I learned Scratch and algorithms with elementary students in Jeju.",
  "創造コンピューティング研究会の活動です。2012年から2014年1月まで五期にわたり、道内の小学生とScratchやアルゴリズムを学びました。",
  "创意计算研究会的活动。2012年至2014年1月，五期与济州小学生一起学习Scratch和算法。"
 ],
 "맥셀(MeXEL)과 앱을 내놓고, 유튜브에서 파이게임과 아두이노, 마이크로비트 만들기를 나눕니다.": [
  "I release MeXEL and apps, and share Pygame, Arduino and micro:bit making on YouTube.",
  "MeXELとアプリを出し、YouTubeでPygameやArduino、micro:bit作りを分かち合っています。",
  "发布MeXEL和应用，并在YouTube分享Pygame、Arduino和micro:bit制作。"
 ],
 "강의 영상 보기": [
  "Watch lecture videos",
  "講義動画を見る",
  "观看讲座视频"
 ],
 "쓴 책과 논문": [
  "Books and papers",
  "書いた本と論文",
  "著作与论文"
 ],
 "스크래치로 배우는 STEAM 교육": [
  "STEAM Education with Scratch",
  "Scratchで学ぶSTEAM教育",
  "用Scratch学习STEAM教育"
 ],
 "다올미디어 공동 집필": [
  "Co-authored, Daol Media",
  "ダオルメディア共同執筆",
  "Daol Media合著"
 ],
 "책, 2014": [
  "Book, 2014",
  "本、2014",
  "书，2014"
 ],
 "계산적 사고력 신장을 위한 PPS 기반 프로그래밍 교육 프로그램": [
  "A PPS-based programming education program for developing computational thinking",
  "計算的思考力を伸ばすためのPPS基盤プログラミング教育プログラム",
  "提升计算思维的PPS编程教育项目"
 ],
 "제주대학교 대학원 과학교육학부 컴퓨터교육전공 박사학위논문": [
  "Doctoral dissertation, Computer Education, Jeju National University",
  "済州大学大学院科学教育学部コンピュータ教育専攻博士学位論文",
  "济州大学研究生院科学教育部计算机教育专业博士学位论文"
 ],
 "논문, 2014": [
  "Paper, 2014",
  "論文、2014",
  "论文，2014"
 ],
 "창의적 생각을 키우는 IT 퍼즐!": [
  "IT Puzzles that Grow Creative Thinking!",
  "創造的思考を育てるITパズル！",
  "培养创造性思维的IT谜题！"
 ],
 "책, 2013": [
  "Book, 2013",
  "本、2013",
  "书，2013"
 ],
 "논문, 2013": [
  "Paper, 2013",
  "論文、2013",
  "论文，2013"
 ],
 "CPS 모형 기반 스크래치 프로그래밍 학습이 언어 창의성에 미치는 영향": [
  "Effects of CPS-model-based Scratch programming learning on language creativity",
  "CPSモデル基盤のScratchプログラミング学習が言語創造性に及ぼす影響",
  "基于CPS模型的Scratch编程学习对语言创造力的影响"
 ],
 "컴퓨터교육학회논문지 16(6), 11-19": [
  "Journal of Korean Association of Computer Education 16(6), 11-19",
  "コンピュータ教育学会論文誌 16(6), 11-19",
  "计算机教育学会论文集 16(6), 11-19"
 ],
 "한국정보올림피아드 초등부 경시부문 문제해결을 통한 알고리즘 교재 개발 및 적용": [
  "Developing and applying algorithm materials through problem solving in the Korean Olympiad in Informatics, elementary division",
  "韓国情報オリンピアド小学校部門の問題解決を通じたアルゴリズム教材の開発と適用",
  "通过韩国信息学奥林匹克小学组解题开发与应用算法教材"
 ],
 "정보교육학회논문지 16(1), 11-20": [
  "Journal of Korean Association of Information Education 16(1), 11-20",
  "情報教育学会論文誌 16(1), 11-20",
  "信息教育学会论文集 16(1), 11-20"
 ],
 "논문, 2012": [
  "Paper, 2012",
  "論文、2012",
  "论文，2012"
 ],
 "초등 예비교사의 컴퓨터과학에 대한 인식 변화를 위한 계산적 사고 기반 알고리즘 학습의 설계와 적용": [
  "Design and application of computational-thinking-based algorithm learning to change pre-service elementary teachers' perceptions of computer science",
  "小学校予備教師のコンピュータ科学への認識変化のための計算的思考基盤アルゴリズム学習の設計と適用",
  "为改变小学预备教师对计算机科学认识而设计的计算思维算法学习"
 ],
 "수산해양교육연구 24(4), 528-542": [
  "Journal of Fisheries and Marine Sciences Education 24(4), 528-542",
  "水産海洋教育研究 24(4), 528-542",
  "水产海洋教育研究 24(4), 528-542"
 ],
 "기하학 문제해결 능력 향상을 위한 STEAM 교육 기반의 종이 접기 애플리케이션의 설계 및 개발": [
  "Design and development of a STEAM-based paper-folding application to improve geometric problem solving",
  "幾何学問題解決能力向上のためのSTEAM教育基盤の折り紙アプリケーションの設計と開発",
  "提升几何解题能力的STEAM折纸应用设计与开发"
 ],
 "한국지식정보기술학회 6(6), 103-110": [
  "Journal of Korea Knowledge Information Technology Society 6(6), 103-110",
  "韓国知識情報技術学会 6(6), 103-110",
  "韩国知识信息技术学会 6(6), 103-110"
 ],
 "논문, 2011": [
  "Paper, 2011",
  "論文、2011",
  "论文，2011"
 ],
 "구글맵기반 사용자 참여형 안드로이드폰 GIS 2.0 응용프로그램 개발": [
  "Developing a user-participatory Android GIS 2.0 application based on Google Maps",
  "Googleマップ基盤のユーザー参加型Android GIS 2.0アプリケーション開発",
  "基于谷歌地图的用户参与型安卓GIS 2.0应用开发"
 ],
 "컴퓨터교육학회논문지 14(4), 11-20": [
  "Journal of Korean Association of Computer Education 14(4), 11-20",
  "コンピュータ教育学会論文誌 14(4), 11-20",
  "计算机教育学会论文集 14(4), 11-20"
 ],
 "스타일 Web 프로그래밍": [
  "Style Web Programming",
  "スタイルWebプログラミング",
  "Style Web编程"
 ],
 "웰북": [
  "WellBook",
  "ウェルブック",
  "WellBook出版社"
 ],
 "책, 2009": [
  "Book, 2009",
  "本、2009",
  "书，2009"
 ],
 "예제로 배우는 Flash 액션 스크립트 & PHP 웹 프로그래밍": [
  "Learning Flash ActionScript & PHP Web Programming by Example",
  "例題で学ぶFlashアクションスクリプト＆PHPウェブプログラミング",
  "例学Flash ActionScript与PHP网页编程"
 ],
 "정보문화사": [
  "Jeongbo Munhwasa",
  "情報文化社",
  "信息文化社"
 ],
 "책, 2001": [
  "Book, 2001",
  "本、2001",
  "书，2001"
 ],
 "읽기 카운터": [
  "Read counters",
  "閲覧カウンター",
  "阅读计数器"
 ],
 "블로그 글 읽힌 횟수를 hits.sh로 셉니다. 배지를 불러올 때마다 1씩 오르므로, 이 화면을 여는 것도 카운트에 포함됩니다.": [
  "Blog reads counted with hits.sh. Each badge load adds one, so opening this page counts too.",
  "ブログ記事の閲覧回数をhits.shで数えます。バッジを読み込むたびに1増えるので、この画面を開くことも含まれます。",
  "用hits.sh统计博客阅读次数。每次加载徽章加一，所以打开此页面也计入。"
 ],
 "codebee.kr 전체": [
  "codebee.kr total",
  "codebee.kr全体",
  "codebee.kr总计"
 ],
 "CodeBee 블로그": [
  "CodeBee Blog",
  "CodeBeeブログ",
  "CodeBee博客"
 ],
 "전체": [
  "Total",
  "全体",
  "总计"
 ],
 "티스토리": [
  "Tistory",
  "Tistory",
  "Tistory"
 ],
 "네이버 블로그": [
  "Naver Blog",
  "Naverブログ",
  "Naver博客"
 ],
 "뿌리 문헌 시리즈 (CodeBee 블로그)": [
  "Root Literature Series (CodeBee Blog)",
  "根本文献シリーズ（CodeBeeブログ）",
  "根本文献系列（CodeBee博客）"
 ],
 "1편 전체 지도": [
  "Part 1: The whole map",
  "第1編 全体地図",
  "第1篇 全图"
 ],
 "2편 Lave & Wenger": [
  "Part 2: Lave & Wenger",
  "第2編 Lave & Wenger",
  "第2篇 Lave & Wenger"
 ],
 "3편 Bandura": [
  "Part 3: Bandura",
  "第3編 Bandura",
  "第3篇 Bandura"
 ],
 "4편 Davis": [
  "Part 4: Davis",
  "第4編 Davis",
  "第4篇 Davis"
 ],
 "5편 Ajzen": [
  "Part 5: Ajzen",
  "第5編 Ajzen",
  "第5篇 Ajzen"
 ],
 "6편 Shulman": [
  "Part 6: Shulman",
  "第6編 Shulman",
  "第6篇 Shulman"
 ],
 "번외 Wing": [
  "Extra: Wing",
  "番外 Wing",
  "番外 Wing"
 ],
 "필요한 것이 있다면 알려 주세요": [
  "Let me know if there's something you need",
  "必要なものがあれば教えてください",
  "如果有什么需要的，请告诉我"
 ],
 "Notion 자료 모음": [
  "Notion collection",
  "Notion資料集",
  "Notion资料集"
 ],
 "CodeBee, 제주": [
  "CodeBee, Jeju",
  "CodeBee、済州",
  "CodeBee，济州"
 ],
 "관리자": [
  "Admin",
  "管理者",
  "管理员"
 ],
 "저장하기": [
  "Save",
  "保存",
  "保存"
 ],
 "변경 취소": [
  "Discard changes",
  "変更を取消",
  "取消更改"
 ],
 "페이지 설정": [
  "Page settings",
  "ページ設定",
  "页面设置"
 ],
 "보기 모드로": [
  "View mode",
  "表示モードへ",
  "查看模式"
 ],
 "로그아웃": [
  "Log out",
  "ログアウト",
  "退出登录"
 ],
 "관리자 로그인": [
  "Admin login",
  "管理者ログイン",
  "管理员登录"
 ],
 "이 홈페이지 저장소에 쓸 수 있는 GitHub 토큰을 넣어 주세요.": [
  "Enter a GitHub token that can write to this homepage repository.",
  "このホームページのリポジトリに書き込めるGitHubトークンを入れてください。",
  "请输入可写入此主页仓库的GitHub令牌。"
 ],
 "토큰 만들기": [
  "Create token",
  "トークンを作る",
  "创建令牌"
 ],
 "GitHub 토큰": [
  "GitHub token",
  "GitHubトークン",
  "GitHub令牌"
 ],
 "이 기기에서 로그인 유지": [
  "Stay logged in on this device",
  "この端末でログインを維持",
  "在此设备上保持登录"
 ],
 "취소": [
  "Cancel",
  "キャンセル",
  "取消"
 ],
 "로그인": [
  "Log in",
  "ログイン",
  "登录"
 ],
 "GitHub에서 보기": [
  "View on GitHub",
  "GitHubで見る",
  "在GitHub查看"
 ],
 "3D 화면을 켤 수 없어 그림으로 보여 줍니다.": [
  "3D view unavailable, showing images instead.",
  "3D画面を起動できないため、画像で表示します。",
  "无法启用3D画面，改以图片显示。"
 ],
 "들쭉날쭉한 리듬이네요.": [
  "Quite an uneven rhythm.",
  "かなり不規則なリズムですね。",
  "节奏相当不均匀呢。"
 ],
 "아주 고른 리듬이네요.": [
  "A very even rhythm!",
  "とても均一なリズムですね。",
  "节奏非常均匀呢。"
 ],
 "일정한 박자로 계속 두드려 보세요.": [
  "Keep tapping at a steady beat.",
  "一定の拍子で叩き続けてみてください。",
  "请继续以稳定的节拍敲击。"
 ],
 "조금씩 흔들리는 리듬이네요.": [
  "A slightly wavering rhythm.",
  "少し揺れるリズムですね。",
  "节奏有点摇摆呢。"
 ]
};
const ATTRS = {"주요 메뉴": ["Main menu", "主要メニュー", "主菜单"], "벌집 속 프로젝트": ["Projects in the honeycomb", "蜂の巣の中のプロジェクト", "蜂巢中的项目"], "고른 프로젝트": ["Selected project", "選んだプロジェクト", "所选项目"], "관리자 모드": ["Admin mode", "管理者モード", "管理员模式"], "codebee.kr 방문 수": ["codebee.kr visits", "codebee.kr訪問数", "codebee.kr访问量"], "CodeBee 블로그 읽기 수": ["CodeBee blog reads", "CodeBeeブログ閲覧数", "CodeBee博客阅读量"], "티스토리 읽기 수": ["Tistory reads", "Tistory閲覧数", "Tistory阅读量"], "네이버 블로그 읽기 수": ["Naver blog reads", "Naverブログ閲覧数", "Naver博客阅读量"], "돼지감자 캐릭터 그림": ["Pig Potato character illustration", "豚ジャガイモキャラクターの絵", "猪土豆角色插图"], "손을 흔드는 주황색 로봇 그림": ["Orange robot waving illustration", "手を振るオレンジ色ロボットの絵", "挥手的橙色机器人插图"], "예전 홈페이지에 그려 넣은, 키보드를 두드리며 회로 기판을 치켜든 메이커 그림": ["Maker illustration from the old homepage, typing and holding up a circuit board", "旧ホームページに描いた、キーボードを叩きながら基板を掲げるメーカーの絵", "旧主页上的创客插图，敲键盘并举起电路板"], "1편 읽기 수": ["Part 1 reads", "第1編閲覧数", "第1篇阅读量"], "2편 읽기 수": ["Part 2 reads", "第2編閲覧数", "第2篇阅读量"], "3편 읽기 수": ["Part 3 reads", "第3編閲覧数", "第3篇阅读量"], "4편 읽기 수": ["Part 4 reads", "第4編閲覧数", "第4篇阅读量"], "5편 읽기 수": ["Part 5 reads", "第5編閲覧数", "第5篇阅读量"], "6편 읽기 수": ["Part 6 reads", "第6編閲覧数", "第6篇阅读量"], "번외편 읽기 수": ["Extra part reads", "番外編閲覧数", "番外篇阅读量"]};
const LANGS = ["ko", "en", "ja", "zh"];
const NAMES = { ko: "한국어", en: "English", ja: "日本語", zh: "中文" };
const TITLES = {
  ko: "CodeBee 코드비 | 제주 김병수의 교육 앱·게임·AI 연구",
  en: "CodeBee | Educational apps, games and AI research by Byeongsu Kim in Jeju",
  ja: "CodeBee | 済州キム・ビョンスの教育アプリ・ゲーム・AI研究",
  zh: "CodeBee | 济州金炳洙的教育应用、游戏与AI研究",
};
const paramLang = new URLSearchParams(location.search).get("lang");
let lang = paramLang || localStorage.getItem("codebee-lang") || (navigator.language || "ko").slice(0, 2);
if (!LANGS.includes(lang)) lang = "en";
const originals = new WeakMap();
function translateNode(node) {
  const raw = node.nodeValue, key = raw.trim();
  if (!key) return;
  if (!originals.has(node)) originals.set(node, key);
  const orig = originals.get(node);
  const entry = DICT[orig];
  const text = lang === "ko" || !entry ? orig : entry[LANGS.indexOf(lang) - 1];
  const next = raw.replace(key, text);
  if (next !== raw) node.nodeValue = next;
}
function translateTree(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(translateNode);
}
function apply() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  document.title = TITLES[lang];
  translateTree(document.body);
  document.querySelectorAll("[aria-label], [alt]").forEach(el => {
    for (const name of ["aria-label", "alt"]) {
      const value = el.getAttribute(name);
      if (!value) continue;
      const key = "orig" + name.replace("-", "");
      if (!el.dataset[key]) el.dataset[key] = value;
      const orig = el.dataset[key], entry = ATTRS[orig];
      el.setAttribute(name, lang === "ko" || !entry ? orig : entry[LANGS.indexOf(lang) - 1]);
    }
  });
  document.querySelectorAll("#lang-switch button").forEach(b => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    b.classList.toggle("on", b.dataset.lang === lang);
  });
}
const bar = document.createElement("div");
bar.id = "lang-switch";
bar.setAttribute("role", "group");
bar.setAttribute("aria-label", "Language");
for (const code of LANGS) {
  const b = document.createElement("button");
  b.type = "button"; b.dataset.lang = code; b.textContent = NAMES[code];
  b.addEventListener("click", () => {
    lang = code;
    localStorage.setItem("codebee-lang", code);
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    history.replaceState(null, "", url);
    apply();
  });
  bar.append(b);
}
document.body.append(bar);
apply();
if (paramLang && LANGS.includes(paramLang)) {
  localStorage.setItem("codebee-lang", paramLang);
  for (const ms of [300, 1000, 2500]) setTimeout(() => {
    if (lang === paramLang && new URLSearchParams(location.search).get("lang") !== paramLang) {
      const url = new URL(location.href);
      url.searchParams.set("lang", paramLang);
      history.replaceState(null, "", url);
      apply();
    }
  }, ms);
}
new MutationObserver(muts => {
  for (const m of muts) for (const n of m.addedNodes) {
    if (n.nodeType === 3) translateNode(n);
    else if (n.nodeType === 1 && n.id !== "lang-switch") translateTree(n);
  }
}).observe(document.body, { childList: true, subtree: true });
