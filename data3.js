(window.EAW_WEEKS = window.EAW_WEEKS || []).push(
{
  id: 5, title: "시간 표현과 시제", img: "assets/img/w5.jpg", tagline: "현재 · 과거 · 미래를 말해요",
  lessons: [
    {
      id: "5-1", no: 21, week: 5, title: "현재시제", sub: "(always · usually · often)", img: "assets/img/story-desk.jpg",
      story: {
        title: "현재시제는 지금과 습관을 말해요",
        lines: ["현재시제는 지금 하는 일이나 습관, 변하지 않는 사실을 말해요.", "every day, usually, often 같은 표현과 자주 같이 써요.", "주어가 3인칭 단수면 동사에 -s를 붙이는 것도 잊지 마세요."],
        script: "현재시제는 지금 하는 일이나 습관, 변하지 않는 사실을 말해요. every day, usually, often 같은 표현과 자주 같이 써요. 주어가 3인칭 단수면 동사에 s를 붙이는 것도 잊지 마세요.",
        sec: 53
      },
      quizTag: "현재시제",
      words: [
        { en: "always", ipa: "[ˈɔːlweɪz]", kr: "항상", img: "assets/img/star.jpg", ex: "She always smiles.", exKr: "그녀는 항상 웃어요." },
        { en: "usually", ipa: "[ˈjuːʒuəli]", kr: "보통", img: "assets/img/calendar.jpg", ex: "I usually walk to school.", exKr: "나는 보통 걸어서 학교에 가요." },
        { en: "often", ipa: "[ˈɔːfn]", kr: "자주", img: "assets/img/clock.jpg", ex: "We often play soccer.", exKr: "우리는 자주 축구를 해요." },
        { en: "sometimes", ipa: "[ˈsʌmtaɪmz]", kr: "가끔", img: "assets/img/umbrella.jpg", ex: "He sometimes watches TV.", exKr: "그는 가끔 TV를 봐요." },
        { en: "never", ipa: "[ˈnevər]", kr: "결코 ~않다", img: "assets/img/burger.jpg", ex: "I never eat fast food.", exKr: "나는 패스트푸드를 절대 먹지 않아요." }
      ],
      practice: [
        { tokens: ["She", "always", "smiles."], kr: "그녀는 항상 웃어요." },
        { tokens: ["I", "usually", "walk", "to", "school."], kr: "나는 보통 걸어서 학교에 가요." },
        { tokens: ["We", "often", "play", "soccer."], kr: "우리는 자주 축구를 해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "She ___ TV every day.", options: ["watches", "watch", "watching"], answer: 0, explain: "3인칭 단수 'She'에는 'watches'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "They ___ soccer on Sundays.", options: ["play", "plays", "playing"], answer: 0, explain: "'They'에는 동사원형을 써요." },
        { q: "다음 문장의 뜻으로 알맞은 것은?", sentence: "I never eat fast food.", options: ["나는 패스트푸드를 전혀 먹지 않아요.", "나는 가끔 패스트푸드를 먹어요.", "나는 항상 패스트푸드를 먹어요."], answer: 0, explain: "'never'는 '결코 ~않다'예요." },
        { q: "빈칸에 알맞은 말은? (보통)", sentence: "He ___ goes to bed early.", options: ["usually", "never", "today"], answer: 0, explain: "'보통'은 'usually'예요." },
        { q: "다음 중 올바른 문장은?", sentence: "She always smiles. · She smiles always. · She always smile.", options: ["She always smiles.", "She smiles always.", "She always smile."], answer: 0, explain: "빈도 부사는 보통 일반동사 앞에 와요." }
      ]
    },
    {
      id: "5-2", no: 22, week: 5, title: "과거시제 (규칙)", sub: "(-ed · played · studied)", img: "assets/img/story-classroom.jpg",
      story: {
        title: "이미 끝난 일에는 동사 뒤에 -ed를 붙여요",
        lines: ["play → played, study → studied, stop → stopped.", "yesterday, last week 같은 표현과 함께 자주 써요.", "과거형은 주어가 무엇이든 모양이 같아요."],
        script: "이미 끝난 일은 동사 뒤에 ed를 붙여 과거시제로 말해요. play는 played, study는 studied, stop은 stopped가 돼요. yesterday, last week 같은 표현과 함께 자주 써요.",
        sec: 51
      },
      quizTag: "과거시제",
      words: [
        { en: "yesterday", ipa: "[ˈjestərdeɪ]", kr: "어제", img: "assets/img/calendar.jpg", ex: "I studied English yesterday.", exKr: "나는 어제 영어를 공부했어요." },
        { en: "last", ipa: "[læst]", kr: "지난", img: "assets/img/clock.jpg", ex: "We had a test last week.", exKr: "우리는 지난주에 시험을 봤어요." },
        { en: "ago", ipa: "[əˈɡoʊ]", kr: "~ 전에", img: "assets/img/compass.jpg", ex: "I saw him two days ago.", exKr: "나는 이틀 전에 그를 봤어요." },
        { en: "visit", ipa: "[ˈvɪzɪt]", kr: "방문하다", img: "assets/img/map.jpg", ex: "We visited the museum.", exKr: "우리는 박물관을 방문했어요." },
        { en: "cook", ipa: "[kʊk]", kr: "요리하다", img: "assets/img/burger.jpg", ex: "She cooked dinner last night.", exKr: "그녀는 어젯밤에 저녁을 요리했어요." }
      ],
      practice: [
        { tokens: ["I", "studied", "English", "yesterday."], kr: "나는 어제 영어를 공부했어요." },
        { tokens: ["We", "visited", "the", "museum."], kr: "우리는 박물관을 방문했어요." },
        { tokens: ["She", "cooked", "dinner", "last", "night."], kr: "그녀는 어젯밤에 저녁을 요리했어요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ English yesterday.", options: ["studied", "study", "studies"], answer: 0, explain: "어제 일이므로 과거형 'studied'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "They ___ soccer last Sunday.", options: ["played", "play", "plays"], answer: 0, explain: "과거형 'played'가 알맞아요." },
        { q: "'stop'의 과거형으로 알맞은 것은?", sentence: "stop → ___", options: ["stopped", "stoped", "stops"], answer: 0, explain: "stop은 d를 하나 더 붙여 'stopped'가 돼요." },
        { q: "다음 중 과거형이 바르게 쓰인 문장은?", sentence: "She visited her grandma. · She visits her grandma yesterday. · She visit her grandma last week.", options: ["She visited her grandma.", "She visits her grandma yesterday.", "She visit her grandma last week."], answer: 0, explain: "과거 일은 동사 과거형으로 써요." },
        { q: "'study'의 과거형은?", sentence: "study → ___", options: ["studied", "studyed", "studies"], answer: 0, explain: "y로 끝나면 y를 i로 바꾸고 -ed를 붙여 'studied'가 돼요." }
      ]
    },
    {
      id: "5-3", no: 23, week: 5, title: "과거시제 (불규칙)", sub: "(went · saw · ate · had)", img: "assets/img/story-hiking.jpg",
      story: {
        title: "모양이 바뀌는 불규칙 동사",
        lines: ["어떤 동사들은 -ed를 붙이지 않고 모양이 아예 바뀌어요.", "go → went, see → saw, eat → ate, have → had.", "불규칙 동사는 소리 내어 여러 번 읽으며 외워요."],
        script: "어떤 동사들은 ed를 붙이지 않고 모양이 아예 바뀌어요. go는 went, see는 saw, eat은 ate, have는 had가 돼요. 불규칙 동사는 소리 내어 여러 번 읽으며 외워요.",
        sec: 50
      },
      quizTag: "불규칙 과거",
      words: [
        { en: "went", ipa: "[went]", kr: "갔다 (go의 과거형)", img: "assets/img/shoes.jpg", ex: "We went hiking last Sunday.", exKr: "우리는 지난 일요일에 등산을 갔어요." },
        { en: "saw", ipa: "[sɔː]", kr: "보았다 (see의 과거형)", img: "assets/img/camera.jpg", ex: "I saw a rainbow.", exKr: "나는 무지개를 봤어요." },
        { en: "ate", ipa: "[eɪt]", kr: "먹었다 (eat의 과거형)", img: "assets/img/apple.jpg", ex: "I ate lunch at noon.", exKr: "나는 정오에 점심을 먹었어요." },
        { en: "had", ipa: "[hæd]", kr: "가졌다 · 했다 (have의 과거형)", img: "assets/img/gift.jpg", ex: "We had a party.", exKr: "우리는 파티를 했어요." },
        { en: "made", ipa: "[meɪd]", kr: "만들었다 (make의 과거형)", img: "assets/img/palette.jpg", ex: "She made a cake.", exKr: "그녀는 케이크를 만들었어요." }
      ],
      practice: [
        { tokens: ["We", "went", "hiking", "last", "Sunday."], kr: "우리는 지난 일요일에 등산을 갔어요." },
        { tokens: ["I", "saw", "a", "rainbow."], kr: "나는 무지개를 봤어요." },
        { tokens: ["She", "made", "a", "cake."], kr: "그녀는 케이크를 만들었어요." }
      ],
      quiz: [
        { q: "'go'의 과거형은?", sentence: "go → ___", options: ["went", "goed", "gone"], answer: 0, explain: "'go'의 과거형은 'went'예요." },
        { q: "'see'의 과거형은?", sentence: "see → ___", options: ["saw", "seed", "seen"], answer: 0, explain: "'see'의 과거형은 'saw'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "We ___ a party last night.", options: ["had", "have", "haved"], answer: 0, explain: "'have'의 과거형은 'had'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "She ___ a cake yesterday.", options: ["made", "maked", "make"], answer: 0, explain: "'make'의 과거형은 'made'예요." },
        { q: "다음 문장의 뜻은?", sentence: "I ate lunch at noon.", options: ["나는 정오에 점심을 먹었다.", "나는 지금 점심을 먹는다.", "나는 내일 점심을 먹을 것이다."], answer: 0, explain: "'ate'는 '먹었다'는 과거형이에요." }
      ]
    },
    {
      id: "5-4", no: 24, week: 5, title: "미래시제", sub: "(will · be going to)", img: "assets/img/story-beach.jpg",
      story: {
        title: "앞으로 일어날 일은 will로 말해요",
        lines: ["앞으로 일어날 일은 will이나 be going to로 말해요.", "I will visit Jeju. She is going to study tonight.", "will 뒤에는 항상 동사원형이 와요."],
        script: "앞으로 일어날 일은 will이나 be going to로 말해요. I will visit Jeju. She is going to study tonight. will 뒤에는 항상 동사원형이 와요.",
        sec: 49
      },
      quizTag: "미래시제",
      words: [
        { en: "tomorrow", ipa: "[təˈmɑːroʊ]", kr: "내일", img: "assets/img/calendar.jpg", ex: "I will call you tomorrow.", exKr: "나는 내일 너에게 전화할게." },
        { en: "soon", ipa: "[suːn]", kr: "곧", img: "assets/img/clock.jpg", ex: "He will come soon.", exKr: "그는 곧 올 거예요." },
        { en: "plan", ipa: "[plæn]", kr: "계획", img: "assets/img/map.jpg", ex: "What is your plan for the weekend?", exKr: "주말 계획이 뭐니?" },
        { en: "future", ipa: "[ˈfjuːtʃər]", kr: "미래", img: "assets/img/compass.jpg", ex: "I want to be a doctor in the future.", exKr: "나는 미래에 의사가 되고 싶어요." },
        { en: "dream", ipa: "[driːm]", kr: "꿈", img: "assets/img/star.jpg", ex: "My dream is to be a pilot.", exKr: "나의 꿈은 조종사가 되는 거예요." }
      ],
      practice: [
        { tokens: ["I", "will", "visit", "Jeju."], kr: "나는 제주를 방문할 거예요." },
        { tokens: ["She", "is", "going", "to", "study", "tonight."], kr: "그녀는 오늘 밤 공부할 거예요." },
        { tokens: ["We", "will", "meet", "tomorrow."], kr: "우리는 내일 만날 거예요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ visit Jeju next month.", options: ["will", "am", "was"], answer: 0, explain: "미래를 나타내는 'will'이 알맞아요." },
        { q: "빈칸에 알맞은 것은?", sentence: "She is going ___ study tonight.", options: ["to", "for", "at"], answer: 0, explain: "'be going to + 동사원형'이에요." },
        { q: "다음 중 올바른 문장은?", sentence: "He will come soon. · He will comes soon. · He will coming soon.", options: ["He will come soon.", "He will comes soon.", "He will coming soon."], answer: 0, explain: "will 뒤에는 동사원형이 와요." },
        { q: "'tomorrow'의 뜻은?", sentence: "tomorrow", options: ["내일", "어제", "곧"], answer: 0, explain: "'tomorrow'는 '내일'이에요." },
        { q: "다음 문장의 뜻은?", sentence: "We are going to meet tomorrow.", options: ["우리는 내일 만날 거예요.", "우리는 어제 만났어요.", "우리는 매일 만나요."], answer: 0, explain: "'be going to'는 미래를 나타내요." }
      ]
    },
    {
      id: "5-5", no: 25, week: 5, title: "시제 복습", sub: "(5주차 총정리)", img: "assets/img/story-night.jpg",
      story: {
        title: "시간 표현을 먼저 찾으면 시제가 보여요",
        lines: ["yesterday는 과거, tomorrow는 미래, every day는 현재!", "now가 있으면 지금 하고 있는 일이에요.", "시간 표현을 먼저 찾으면 시제가 보여요."],
        script: "현재, 과거, 미래를 구분하는 말들을 다시 확인해 봐요. yesterday는 과거, tomorrow는 미래, every day는 현재예요. 시간 표현을 먼저 찾으면 시제가 보여요.",
        sec: 49
      },
      quizTag: "시제",
      words: [
        { en: "now", ipa: "[naʊ]", kr: "지금", img: "assets/img/clock.jpg", ex: "I am busy now.", exKr: "나는 지금 바빠요." },
        { en: "then", ipa: "[ðen]", kr: "그때 · 그러고 나서", img: "assets/img/calendar.jpg", ex: "We ate lunch and then played.", exKr: "우리는 점심을 먹고 나서 놀았어요." },
        { en: "early", ipa: "[ˈɜːrli]", kr: "일찍", img: "assets/img/bulb.jpg", ex: "I woke up early.", exKr: "나는 일찍 일어났어요." },
        { en: "late", ipa: "[leɪt]", kr: "늦은 · 늦게", img: "assets/img/umbrella.jpg", ex: "Don't be late.", exKr: "늦지 마세요." },
        { en: "tonight", ipa: "[təˈnaɪt]", kr: "오늘 밤", img: "assets/img/ticket.jpg", ex: "I will watch a movie tonight.", exKr: "나는 오늘 밤 영화를 볼 거예요." }
      ],
      practice: [
        { tokens: ["I", "am", "busy", "now."], kr: "나는 지금 바빠요." },
        { tokens: ["We", "went", "hiking", "yesterday."], kr: "우리는 어제 등산을 갔어요." },
        { tokens: ["She", "will", "study", "tonight."], kr: "그녀는 오늘 밤 공부할 거예요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ my homework yesterday.", options: ["finished", "finish", "will finish"], answer: 0, explain: "'yesterday'가 있으므로 과거형 'finished'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "She ___ visit her grandma tomorrow.", options: ["will", "was", "did"], answer: 0, explain: "'tomorrow'가 있으므로 'will'을 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "He ___ soccer every Sunday.", options: ["plays", "played", "will play"], answer: 0, explain: "'every Sunday'는 현재시제와 함께 써요." },
        { q: "다음 중 시제가 바르게 쓰인 문장은?", sentence: "I saw a movie last night. · I see a movie last night. · I will see a movie last night.", options: ["I saw a movie last night.", "I see a movie last night.", "I will see a movie last night."], answer: 0, explain: "'last night'은 과거이므로 'saw'를 써요." },
        { q: "다음 문장의 뜻은?", sentence: "I will study tonight.", options: ["나는 오늘 밤 공부할 거예요.", "나는 어젯밤 공부했어요.", "나는 매일 밤 공부해요."], answer: 0, explain: "'will'은 미래를 나타내요." }
      ]
    }
  ]
},
{
  id: 6, title: "의문사와 명령문", img: "assets/img/w6.jpg", tagline: "무엇 · 어디 · 어떻게 묻고 말해요",
  lessons: [
    {
      id: "6-1", no: 26, week: 6, title: "what / who", sub: "(무엇 · 누구)", img: "assets/img/story-market.jpg",
      story: {
        title: "무엇을 물을 때는 what, 사람을 물을 때는 who",
        lines: ["무엇을 묻거나 사람을 물을 때 what과 who를 써요.", "What is this? It's a pencil. / Who is he? He is my brother.", "의문사는 항상 문장 맨 앞에 와요."],
        script: "무엇을 물을 때는 what, 사람을 물을 때는 who를 써요. What is this? It's a pencil. Who is he? He is my brother. 의문사는 항상 문장 맨 앞에 와요.",
        sec: 47
      },
      quizTag: "what / who",
      words: [
        { en: "what", ipa: "[wɑːt]", kr: "무엇", img: "assets/img/pencil.jpg", ex: "What is your favorite subject?", exKr: "네가 가장 좋아하는 과목은 무엇이니?" },
        { en: "who", ipa: "[huː]", kr: "누구", img: "assets/img/heart.jpg", ex: "Who is your best friend?", exKr: "네 가장 친한 친구는 누구니?" },
        { en: "favorite", ipa: "[ˈfeɪvərɪt]", kr: "가장 좋아하는", img: "assets/img/star.jpg", ex: "Pizza is my favorite food.", exKr: "피자는 내가 가장 좋아하는 음식이에요." },
        { en: "thing", ipa: "[θɪŋ]", kr: "것 · 물건", img: "assets/img/gift.jpg", ex: "What is this thing?", exKr: "이 물건은 무엇이니?" },
        { en: "person", ipa: "[ˈpɜːrsn]", kr: "사람", img: "assets/img/backpack.jpg", ex: "Who is that person?", exKr: "저 사람은 누구니?" }
      ],
      practice: [
        { tokens: ["What", "is", "your", "favorite", "subject?"], kr: "네가 가장 좋아하는 과목은 무엇이니?" },
        { tokens: ["Who", "is", "your", "best", "friend?"], kr: "네 가장 친한 친구는 누구니?" },
        { tokens: ["What", "is", "in", "the", "box?"], kr: "상자 안에 무엇이 있니?" }
      ],
      quiz: [
        { q: "빈칸에 알맞은 말은?", sentence: "___ is this? It's a book.", options: ["What", "Who", "Where"], answer: 0, explain: "물건을 물을 때는 'What'을 써요." },
        { q: "빈칸에 알맞은 말은?", sentence: "___ is he? He is my brother.", options: ["Who", "What", "When"], answer: 0, explain: "사람을 물을 때는 'Who'를 써요." },
        { q: "'What is your favorite subject?'의 알맞은 대답은?", sentence: "What is your favorite subject?", options: ["It's science.", "He is my teacher.", "Yes, I do."], answer: 0, explain: "'무엇'을 묻는 질문에는 과목 이름으로 대답해요." },
        { q: "다음 중 사람을 묻는 질문은?", sentence: "Who is that person? · What is that thing? · How are you?", options: ["Who is that person?", "What is that thing?", "How are you?"], answer: 0, explain: "'Who'는 사람을 물을 때 써요." },
        { q: "빈칸에 알맞은 말은?", sentence: "___ is your favorite food? Pizza.", options: ["What", "Who", "Why"], answer: 0, explain: "음식을 물을 때는 'What'을 써요." }
      ]
    },
    {
      id: "6-2", no: 27, week: 6, title: "when / where", sub: "(언제 · 어디)", img: "assets/img/story-hiking.jpg",
      story: {
        title: "때를 물을 때는 when, 장소를 물을 때는 where",
        lines: ["때를 물을 때는 when, 장소를 물을 때는 where를 써요.", "When is the party? It's on Sunday. / Where is my bag? It's under the desk.", "질문에 맞는 대답의 종류를 생각하며 들어 봐요."],
        script: "때를 물을 때는 when, 장소를 물을 때는 where를 써요. When is the party? It's on Sunday. Where is my bag? It's under the desk.",
        sec: 48
      },
      quizTag: "when / where",
      words: [
        { en: "when", ipa: "[wen]", kr: "언제", img: "assets/img/clock.jpg", ex: "When is your birthday?", exKr: "너의 생일은 언제니?" },
        { en: "where", ipa: "[wer]", kr: "어디", img: "assets/img/map.jpg", ex: "Where do you live?", exKr: "너는 어디에 사니?" },
        { en: "birthday", ipa: "[ˈbɜːrθdeɪ]", kr: "생일", img: "assets/img/gift.jpg", ex: "My birthday is in May.", exKr: "내 생일은 5월이에요." },
        { en: "month", ipa: "[mʌnθ]", kr: "달", img: "assets/img/calendar.jpg", ex: "There are twelve months in a year.", exKr: "일 년에는 열두 달이 있어요." },
        { en: "seat", ipa: "[siːt]", kr: "좌석 · 자리", img: "assets/img/ticket.jpg", ex: "Where is my seat?", exKr: "내 자리는 어디인가요?" }
      ],
      practice: [
        { tokens: ["When", "is", "your", "birthday?"], kr: "너의 생일은 언제니?" },
        { tokens: ["Where", "is", "my", "bag?"], kr: "내 가방은 어디 있니?" },
        { tokens: ["Where", "do", "you", "live?"], kr: "너는 어디에 사니?" }
      ],
      quiz: [
        { q: "빈칸에 알맞은 말은?", sentence: "___ is your birthday? It's in May.", options: ["When", "Where", "What"], answer: 0, explain: "때를 물을 때는 'When'을 써요." },
        { q: "빈칸에 알맞은 말은?", sentence: "___ is my bag? It's under the desk.", options: ["Where", "When", "Who"], answer: 0, explain: "장소를 물을 때는 'Where'를 써요." },
        { q: "'Where do you live?'의 알맞은 대답은?", sentence: "Where do you live?", options: ["I live in Daegu.", "It's on Monday.", "Yes, I do."], answer: 0, explain: "장소로 대답해요." },
        { q: "다음 질문에 맞는 대답은?", sentence: "When is the party?", options: ["It's on Sunday.", "It's in the park.", "It's my sister."], answer: 0, explain: "'When' 질문에는 때로 대답해요." },
        { q: "다음 중 장소를 묻는 질문은?", sentence: "Where is the library? · When is lunch? · Who is she?", options: ["Where is the library?", "When is lunch?", "Who is she?"], answer: 0, explain: "'Where'는 장소를 물어요." }
      ]
    },
    {
      id: "6-3", no: 28, week: 6, title: "why / how", sub: "(왜 · 어떻게)", img: "assets/img/story-school.jpg",
      story: {
        title: "이유는 why, 방법은 how로 물어요",
        lines: ["이유를 물을 때는 why, 방법이나 상태를 물을 때는 how를 써요.", "Why are you late? Because I missed the bus. / How do you go to school? By bike.", "Why 질문에는 because로 대답해요."],
        script: "이유를 물을 때는 why, 방법이나 상태를 물을 때는 how를 써요. Why are you late? Because I missed the bus. How do you go to school? By bike. why 질문에는 because로 대답해요.",
        sec: 50
      },
      quizTag: "why / how",
      words: [
        { en: "why", ipa: "[waɪ]", kr: "왜", img: "assets/img/bulb.jpg", ex: "Why are you smiling?", exKr: "왜 웃고 있니?" },
        { en: "how", ipa: "[haʊ]", kr: "어떻게", img: "assets/img/compass.jpg", ex: "How do you go to school?", exKr: "너는 어떻게 학교에 가니?" },
        { en: "because", ipa: "[bɪˈkɔːz]", kr: "왜냐하면", img: "assets/img/heart.jpg", ex: "I like it because it is fun.", exKr: "재미있어서 그것을 좋아해요." },
        { en: "by", ipa: "[baɪ]", kr: "~로 (수단)", img: "assets/img/bike.jpg", ex: "I go to school by bike.", exKr: "나는 자전거로 학교에 가요." },
        { en: "way", ipa: "[weɪ]", kr: "방법 · 길", img: "assets/img/map.jpg", ex: "What is the best way to get there?", exKr: "그곳에 가는 가장 좋은 방법은 뭐니?" }
      ],
      practice: [
        { tokens: ["Why", "are", "you", "late?"], kr: "왜 늦었니?" },
        { tokens: ["How", "do", "you", "go", "to", "school?"], kr: "너는 어떻게 학교에 가니?" },
        { tokens: ["I", "like", "it", "because", "it", "is", "fun."], kr: "나는 재미있어서 그것을 좋아해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 말은?", sentence: "___ are you late? I missed the bus.", options: ["Why", "How", "Where"], answer: 0, explain: "이유를 물을 때는 'Why'를 써요." },
        { q: "빈칸에 알맞은 말은?", sentence: "___ do you go to school? By bike.", options: ["How", "Why", "When"], answer: 0, explain: "방법을 물을 때는 'How'를 써요." },
        { q: "'Why' 질문에 알맞은 대답은?", sentence: "Why do you like it?", options: ["Because I like it.", "By bus.", "It's on Monday."], answer: 0, explain: "'Why'에는 'Because'로 이유를 말해요." },
        { q: "'How do you go to school?'의 알맞은 대답은?", sentence: "How do you go to school?", options: ["By bus.", "Because I'm happy.", "It's my school."], answer: 0, explain: "'How'에는 방법으로 대답해요." },
        { q: "다음 문장의 뜻은?", sentence: "I go to school by bike.", options: ["나는 자전거로 학교에 가요.", "나는 버스를 타고 학교에 가요.", "나는 걸어서 학교에 가요."], answer: 0, explain: "'by bike'는 '자전거로'라는 뜻이에요." }
      ]
    },
    {
      id: "6-4", no: 29, week: 6, title: "명령문과 제안", sub: "(Please · Don't · Let's)", img: "assets/img/story-park.jpg",
      story: {
        title: "명령문은 동사원형으로 시작해요",
        lines: ["명령문은 주어 없이 동사원형으로 시작해요.", "Open the door. Don't run here. / Let's는 '~하자'는 제안이에요. Let's go!", "부탁할 때는 Please를 붙여요."],
        script: "명령문은 주어 없이 동사원형으로 시작해요. Open the door. Don't run here. Let's는 하자라는 제안이에요. Let's go. 부탁할 때는 Please를 붙여요.",
        sec: 47
      },
      quizTag: "명령문 · 제안",
      words: [
        { en: "please", ipa: "[pliːz]", kr: "부디", img: "assets/img/flower.jpg", ex: "Please sit down.", exKr: "앉아 주세요." },
        { en: "careful", ipa: "[ˈkerfl]", kr: "조심하는", img: "assets/img/umbrella.jpg", ex: "Be careful!", exKr: "조심해!" },
        { en: "hurry", ipa: "[ˈhɜːri]", kr: "서두르다", img: "assets/img/clock.jpg", ex: "Hurry up!", exKr: "서둘러!" },
        { en: "listen", ipa: "[ˈlɪsn]", kr: "듣다", img: "assets/img/music.jpg", ex: "Listen carefully.", exKr: "잘 들어 보세요." },
        { en: "follow", ipa: "[ˈfɑːloʊ]", kr: "따르다", img: "assets/img/shoes.jpg", ex: "Please follow me.", exKr: "저를 따라오세요." }
      ],
      practice: [
        { tokens: ["Please", "open", "the", "door."], kr: "문을 열어 주세요." },
        { tokens: ["Don't", "run", "in", "the", "hall."], kr: "복도에서 뛰지 마세요." },
        { tokens: ["Let's", "play", "soccer", "together."], kr: "함께 축구하자." }
      ],
      quiz: [
        { q: "다음 문장을 명령문으로 바르게 쓴 것은?", sentence: "You open the door.", options: ["Open the door.", "You open the door.", "Opens the door."], answer: 0, explain: "명령문은 주어 없이 동사원형으로 시작해요." },
        { q: "'뛰지 마세요'를 영어로 바르게 쓴 것은?", sentence: "뛰지 마세요", options: ["Don't run.", "Not run.", "Doesn't run."], answer: 0, explain: "금지 명령문은 'Don't + 동사원형'이에요." },
        { q: "'~하자'라는 제안을 할 때 쓰는 말은?", sentence: "___ play soccer!", options: ["Let's", "Please", "Don't"], answer: 0, explain: "'Let's + 동사원형'은 '~하자'라는 뜻이에요." },
        { q: "빈칸에 알맞은 말은?", sentence: "___ sit down.", options: ["Please", "Let's", "Don't"], answer: 0, explain: "부탁할 때는 'Please'를 붙여요." },
        { q: "'조심해!'를 영어로 바르게 쓴 것은?", sentence: "조심해!", options: ["Be careful!", "Be carefully!", "You careful!"], answer: 0, explain: "'조심해!'는 'Be careful!'이에요." }
      ]
    },
    {
      id: "6-5", no: 30, week: 6, title: "의문사 · 명령문 복습", sub: "(6주차 총정리)", img: "assets/img/story-beach.jpg",
      story: {
        title: "의문사 여섯 가지를 모두 모아 봐요",
        lines: ["what, who, when, where, why, how를 모두 모아 봐요.", "질문은 의문사 + 동사 + 주어 순서로 만들어요.", "명령문과 Let's도 함께 확인해요."],
        script: "what, who, when, where, why, how를 모두 모아 봐요. 질문은 의문사 다음에 동사와 주어 순서로 만들어요. 명령문과 Let's도 함께 확인해요.",
        sec: 48
      },
      quizTag: "의문사 · 명령문",
      words: [
        { en: "holiday", ipa: "[ˈhɑːlədeɪ]", kr: "휴일", img: "assets/img/calendar.jpg", ex: "Where will you go on holiday?", exKr: "휴일에 어디에 갈 거니?" },
        { en: "ticket", ipa: "[ˈtɪkɪt]", kr: "표", img: "assets/img/ticket.jpg", ex: "Where is my ticket?", exKr: "내 표는 어디 있니?" },
        { en: "sun", ipa: "[sʌn]", kr: "태양", img: "assets/img/star.jpg", ex: "The sun is bright.", exKr: "태양은 밝아요." },
        { en: "sea", ipa: "[siː]", kr: "바다", img: "assets/img/compass.jpg", ex: "I want to see the sea.", exKr: "나는 바다를 보고 싶어요." },
        { en: "trip", ipa: "[trɪp]", kr: "여행", img: "assets/img/plane.jpg", ex: "How was your trip?", exKr: "여행은 어땠니?" }
      ],
      practice: [
        { tokens: ["Where", "will", "you", "go", "on", "holiday?"], kr: "휴일에 어디에 갈 거니?" },
        { tokens: ["Why", "do", "you", "like", "the", "sea?"], kr: "왜 바다를 좋아하니?" },
        { tokens: ["Let's", "take", "a", "photo."], kr: "사진을 찍자." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 말은?", sentence: "___ is that boy? He is my friend.", options: ["Who", "What", "Where"], answer: 0, explain: "사람을 물을 때는 'Who'예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "___ do you like the sea? Because it is beautiful.", options: ["Why", "When", "How"], answer: 0, explain: "이유를 물을 때는 'Why'예요." },
        { q: "다음 중 올바른 의문문은?", sentence: "Where do you live? · Where you do live? · Where do live you?", options: ["Where do you live?", "Where you do live?", "Where do live you?"], answer: 0, explain: "의문사 + do + 주어 + 동사원형 순서예요." },
        { q: "'~하자'라는 뜻의 문장은?", sentence: "Let's take a photo. · Take a photo. · Don't take a photo.", options: ["Let's take a photo.", "Take a photo.", "Don't take a photo."], answer: 0, explain: "'Let's'가 '~하자'예요." },
        { q: "다음 중 명령문은?", sentence: "Open your book. · You open your book. · Are you open your book?", options: ["Open your book.", "You open your book.", "Are you open your book?"], answer: 0, explain: "동사원형으로 시작하면 명령문이에요." }
      ]
    }
  ]
}
);
