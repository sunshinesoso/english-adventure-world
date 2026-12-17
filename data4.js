(window.EAW_WEEKS = window.EAW_WEEKS || []).push(
{
  id: 7, title: "문법 핵심 확장", img: "assets/img/w7.jpg", tagline: "a/an · 복수형 · 진행형 · 조동사",
  lessons: [
    {
      id: "7-1", no: 31, week: 7, title: "셀 수 있는 명사와 a/an", sub: "(a book · an apple)", img: "assets/img/story-market.jpg",
      story: {
        title: "하나를 셀 수 있는 명사에는 a나 an을 붙여요",
        lines: ["하나, 둘 셀 수 있는 명사에는 a나 an을 붙여요.", "자음 소리 앞에는 a, 모음 소리 앞에는 an을 써요.", "a book, an apple, an hour처럼 소리로 판단해요."],
        script: "하나, 둘 셀 수 있는 명사에는 a나 an을 붙여요. 자음 소리 앞에는 a, 모음 소리 앞에는 an을 써요. a book, an apple, an hour처럼 글로 쓰인 글자가 아니라 소리로 판단해요.",
        sec: 52
      },
      quizTag: "a / an",
      words: [
        { en: "an", ipa: "[æn]", kr: "하나의 (모음 소리 앞)", img: "assets/img/apple.jpg", ex: "I ate an apple.", exKr: "나는 사과 하나를 먹었어요." },
        { en: "a", ipa: "[ə]", kr: "하나의 (자음 소리 앞)", img: "assets/img/pencil.jpg", ex: "She has a pencil.", exKr: "그녀는 연필 한 자루가 있어요." },
        { en: "box", ipa: "[bɑːks]", kr: "상자", img: "assets/img/gift.jpg", ex: "It is a box.", exKr: "그것은 상자예요." },
        { en: "hour", ipa: "[ˈaʊər]", kr: "시간", img: "assets/img/clock.jpg", ex: "It takes an hour.", exKr: "한 시간이 걸려요." },
        { en: "umbrella", ipa: "[ʌmˈbrelə]", kr: "우산", img: "assets/img/umbrella.jpg", ex: "I have an umbrella.", exKr: "나는 우산이 하나 있어요." }
      ],
      practice: [
        { tokens: ["She", "has", "a", "pencil."], kr: "그녀는 연필 한 자루가 있어요." },
        { tokens: ["I", "ate", "an", "apple."], kr: "나는 사과 하나를 먹었어요." },
        { tokens: ["Take", "an", "umbrella", "with", "you."], kr: "우산을 하나 챙겨 가세요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I have ___ apple.", options: ["an", "a", "some"], answer: 0, explain: "모음 소리로 시작하므로 'an'을 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "She has ___ book.", options: ["a", "an", "some"], answer: 0, explain: "자음 소리로 시작하므로 'a'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "It takes ___ hour.", options: ["an", "a", "two"], answer: 0, explain: "'hour'는 h가 소리 나지 않아 모음 소리로 시작해요." },
        { q: "다음 중 올바른 것은?", sentence: "an umbrella · a umbrella · an book", options: ["an umbrella", "a umbrella", "an book"], answer: 0, explain: "'umbrella'는 모음 소리로 시작해서 'an'을 써요." },
        { q: "다음 중 셀 수 없는 명사는?", sentence: "water · apple · book", options: ["water", "apple", "book"], answer: 0, explain: "물(water)은 셀 수 없는 명사예요." }
      ]
    },
    {
      id: "7-2", no: 32, week: 7, title: "복수형 만들기", sub: "(-s · -es · men · children)", img: "assets/img/story-school.jpg",
      story: {
        title: "둘 이상을 말할 때 명사 모양이 바뀌어요",
        lines: ["둘 이상을 말할 때 명사에 -s나 -es를 붙여요.", "box → boxes, baby → babies, man → men처럼 변하는 것도 있어요.", "복수형 앞에는 a/an을 쓰지 않아요."],
        script: "둘 이상을 말할 때 명사에 s나 es를 붙여요. box는 boxes, baby는 babies, man은 men처럼 변하는 것도 있어요. 복수형 앞에는 a나 an을 쓰지 않아요.",
        sec: 51
      },
      quizTag: "복수형",
      words: [
        { en: "book", ipa: "[bʊk]", kr: "책", img: "assets/img/books.jpg", ex: "I have two books.", exKr: "나는 책이 두 권 있어요." },
        { en: "box", ipa: "[bɑːks]", kr: "상자", img: "assets/img/gift.jpg", ex: "There are three boxes.", exKr: "상자가 세 개 있어요." },
        { en: "baby", ipa: "[ˈbeɪbi]", kr: "아기", img: "assets/img/heart.jpg", ex: "The babies are sleeping.", exKr: "아기들이 자고 있어요." },
        { en: "man", ipa: "[mæn]", kr: "남자", img: "assets/img/backpack.jpg", ex: "Two men are talking.", exKr: "두 남자가 이야기하고 있어요." },
        { en: "foot", ipa: "[fʊt]", kr: "발", img: "assets/img/shoes.jpg", ex: "My feet are cold.", exKr: "내 발이 차가워요." }
      ],
      practice: [
        { tokens: ["I", "have", "two", "books."], kr: "나는 책이 두 권 있어요." },
        { tokens: ["The", "babies", "are", "sleeping."], kr: "아기들이 자고 있어요." },
        { tokens: ["Two", "men", "are", "talking."], kr: "두 남자가 이야기하고 있어요." }
      ],
      quiz: [
        { q: "'box'의 복수형은?", sentence: "box → ___", options: ["boxes", "boxs", "boxies"], answer: 0, explain: "x로 끝나면 -es를 붙여 'boxes'가 돼요." },
        { q: "'baby'의 복수형은?", sentence: "baby → ___", options: ["babies", "babys", "babyes"], answer: 0, explain: "자음 + y로 끝나면 y를 i로 바꾸고 -es를 붙여요." },
        { q: "'man'의 복수형은?", sentence: "man → ___", options: ["men", "mans", "menes"], answer: 0, explain: "'man'의 복수형은 'men'이에요." },
        { q: "빈칸에 알맞은 것은? (book)", sentence: "I have two ___.", options: ["books", "book", "a book"], answer: 0, explain: "둘 이상이므로 'books'를 써요." },
        { q: "다음 중 올바른 표현은?", sentence: "three children · three childs · three child", options: ["three children", "three childs", "three child"], answer: 0, explain: "'child'의 복수형은 'children'이에요." }
      ]
    },
    {
      id: "7-3", no: 33, week: 7, title: "현재진행형", sub: "(be + -ing)", img: "assets/img/story-park.jpg",
      story: {
        title: "지금 하고 있는 일은 be동사 + 동사-ing",
        lines: ["지금 하고 있는 일은 be동사 + 동사-ing로 말해요.", "I am reading. She is running. They are playing.", "now, right now 같은 말과 함께 자주 써요."],
        script: "지금 하고 있는 일은 be동사와 동사 ing로 말해요. I am reading. She is running. They are playing. now, right now 같은 말과 함께 자주 써요.",
        sec: 49
      },
      quizTag: "현재진행형",
      words: [
        { en: "running", ipa: "[ˈrʌnɪŋ]", kr: "달리는", img: "assets/img/shoes.jpg", ex: "He is running now.", exKr: "그는 지금 달리고 있어요." },
        { en: "reading", ipa: "[ˈriːdɪŋ]", kr: "읽는", img: "assets/img/books.jpg", ex: "She is reading a book.", exKr: "그녀는 책을 읽고 있어요." },
        { en: "eating", ipa: "[ˈiːtɪŋ]", kr: "먹는", img: "assets/img/burger.jpg", ex: "They are eating lunch.", exKr: "그들은 점심을 먹고 있어요." },
        { en: "singing", ipa: "[ˈsɪŋɪŋ]", kr: "노래하는", img: "assets/img/music.jpg", ex: "I am singing a song.", exKr: "나는 노래를 부르고 있어요." },
        { en: "playing", ipa: "[ˈpleɪɪŋ]", kr: "놀고 있는 · 하고 있는", img: "assets/img/soccer.jpg", ex: "The kids are playing soccer.", exKr: "아이들이 축구를 하고 있어요." }
      ],
      practice: [
        { tokens: ["I", "am", "reading", "a", "book."], kr: "나는 책을 읽고 있어요." },
        { tokens: ["She", "is", "running", "now."], kr: "그녀는 지금 달리고 있어요." },
        { tokens: ["They", "are", "playing", "soccer."], kr: "그들은 축구를 하고 있어요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "She ___ reading a book.", options: ["is", "am", "are"], answer: 0, explain: "'She'에는 'is'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "They are ___ soccer.", options: ["playing", "play", "plays"], answer: 0, explain: "be동사 뒤에는 동사-ing를 써요." },
        { q: "'run'의 -ing형으로 알맞은 것은?", sentence: "run → ___", options: ["running", "runing", "runnning"], answer: 0, explain: "run은 n을 하나 더 붙여 'running'이 돼요." },
        { q: "다음 중 올바른 문장은?", sentence: "I am eating lunch. · I eating lunch. · I am eat lunch.", options: ["I am eating lunch.", "I eating lunch.", "I am eat lunch."], answer: 0, explain: "'am + eating' 형태가 알맞아요." },
        { q: "다음 문장의 뜻은?", sentence: "He is running now.", options: ["그는 지금 달리고 있어요.", "그는 매일 달려요.", "그는 어제 달렸어요."], answer: 0, explain: "'is running'은 지금 하고 있는 일이에요." }
      ]
    },
    {
      id: "7-4", no: 34, week: 7, title: "조동사 can / must", sub: "(~할 수 있다 · ~해야 한다)", img: "assets/img/story-hiking.jpg",
      story: {
        title: "can은 '~할 수 있다', must는 '~해야 한다'",
        lines: ["can은 '~할 수 있다', must는 '~해야 한다'는 뜻이에요.", "can swim, must wear처럼 조동사 뒤에는 동사원형이 와요.", "I can ride a bike. You must wear a helmet."],
        script: "can은 할 수 있다, must는 해야 한다는 뜻이에요. can swim, must wear처럼 조동사 뒤에는 동사원형이 와요. I can ride a bike. You must wear a helmet.",
        sec: 49
      },
      quizTag: "조동사",
      words: [
        { en: "can", ipa: "[kæn]", kr: "~할 수 있다", img: "assets/img/bike.jpg", ex: "I can ride a bike.", exKr: "나는 자전거를 탈 수 있어요." },
        { en: "must", ipa: "[mʌst]", kr: "~해야 한다", img: "assets/img/umbrella.jpg", ex: "You must take an umbrella.", exKr: "너는 우산을 꼭 챙겨야 해요." },
        { en: "sing", ipa: "[sɪŋ]", kr: "노래하다", img: "assets/img/music.jpg", ex: "She can sing very well.", exKr: "그녀는 노래를 아주 잘해요." },
        { en: "draw", ipa: "[drɔː]", kr: "그리다", img: "assets/img/palette.jpg", ex: "I can draw a cat.", exKr: "나는 고양이를 그릴 수 있어요." },
        { en: "carry", ipa: "[ˈkæri]", kr: "나르다", img: "assets/img/backpack.jpg", ex: "He can carry the box.", exKr: "그는 상자를 나를 수 있어요." }
      ],
      practice: [
        { tokens: ["I", "can", "sing", "very", "well."], kr: "나는 노래를 아주 잘할 수 있어요." },
        { tokens: ["You", "must", "wear", "a", "helmet."], kr: "너는 헬멧을 꼭 써야 해요." },
        { tokens: ["She", "can", "draw", "a", "cat."], kr: "그녀는 고양이를 그릴 수 있어요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은? (할 수 있다)", sentence: "I ___ swim.", options: ["can", "must", "am"], answer: 0, explain: "'~할 수 있다'는 'can'이에요." },
        { q: "빈칸에 알맞은 것은? (꼭 해야 한다)", sentence: "You ___ wear a helmet.", options: ["must", "can", "don't"], answer: 0, explain: "'~해야 한다'는 'must'예요." },
        { q: "다음 중 올바른 문장은?", sentence: "She can sing well. · She can sings well. · She cans sing well.", options: ["She can sing well.", "She can sings well.", "She cans sing well."], answer: 0, explain: "조동사 뒤에는 동사원형을 써요." },
        { q: "다음 문장의 뜻은?", sentence: "You must wear a helmet.", options: ["너는 헬멧을 꼭 써야 해요.", "너는 헬멧을 쓸 수 있어요.", "너는 헬멧을 쓰지 않아도 돼요."], answer: 0, explain: "'must'는 '~해야 한다'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "He can ___ the box.", options: ["carry", "carries", "carrying"], answer: 0, explain: "조동사 뒤에는 동사원형 'carry'를 써요." }
      ]
    },
    {
      id: "7-5", no: 35, week: 7, title: "7주차 복습", sub: "(총정리)", img: "assets/img/story-night.jpg",
      story: {
        title: "a/an, 복수형, 진행형, 조동사를 정리해요",
        lines: ["명사 앞에는 a/an, 지금 하는 일에는 be + -ing!", "조동사 뒤에는 언제나 동사원형이 와요.", "오늘은 7주차에서 배운 규칙을 한 번에 확인해 봐요."],
        script: "a와 an, 복수형, 현재진행형, can과 must를 한 번에 정리해요. 명사 앞에는 a와 an, 지금 하는 일에는 be동사와 ing, 조동사 뒤에는 언제나 동사원형이 와요.",
        sec: 48
      },
      quizTag: "7주차 총정리",
      words: [
        { en: "hope", ipa: "[hoʊp]", kr: "바라다", img: "assets/img/star.jpg", ex: "I hope you can come.", exKr: "네가 올 수 있길 바라." },
        { en: "many", ipa: "[ˈmeni]", kr: "많은", img: "assets/img/books.jpg", ex: "I have many books.", exKr: "나는 책이 많이 있어요." },
        { en: "everyone", ipa: "[ˈevriwʌn]", kr: "모두", img: "assets/img/heart.jpg", ex: "Everyone is happy.", exKr: "모두가 행복해요." },
        { en: "lesson", ipa: "[ˈlesn]", kr: "수업 · 교훈", img: "assets/img/pencil.jpg", ex: "This lesson is easy.", exKr: "이 수업은 쉬워요." },
        { en: "clever", ipa: "[ˈklevər]", kr: "영리한", img: "assets/img/bulb.jpg", ex: "The clever girl can solve it.", exKr: "그 영리한 소녀는 그것을 풀 수 있어요." }
      ],
      practice: [
        { tokens: ["I", "can", "see", "many", "stars."], kr: "나는 많은 별을 볼 수 있어요." },
        { tokens: ["She", "is", "having", "a", "lesson."], kr: "그녀는 수업을 듣고 있어요." },
        { tokens: ["Everyone", "must", "be", "careful."], kr: "모두 조심해야 해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은? (book)", sentence: "There are many ___ on the desk.", options: ["books", "book", "a book"], answer: 0, explain: "'many' 뒤에는 복수형을 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "She is ___ a lesson now.", options: ["having", "have", "has"], answer: 0, explain: "지금 하는 일이므로 'is having'이에요." },
        { q: "빈칸에 알맞은 것은?", sentence: "I can ___ many stars.", options: ["see", "sees", "seeing"], answer: 0, explain: "can 뒤에는 동사원형이 와요." },
        { q: "다음 중 올바른 문장은?", sentence: "He must be careful. · He must is careful. · He must careful.", options: ["He must be careful.", "He must is careful.", "He must careful."], answer: 0, explain: "'must + 동사원형'이에요." },
        { q: "다음 중 'a'와 'an'을 바르게 쓴 것은?", sentence: "an egg · a egg · an book", options: ["an egg", "a egg", "an book"], answer: 0, explain: "'egg'는 모음 소리로 시작하므로 'an'을 써요." }
      ]
    }
  ]
},
{
  id: 8, title: "실전 문장 완성", img: "assets/img/w8.jpg", tagline: "배운 것을 모두 모아 긴 문장으로",
  lessons: [
    {
      id: "8-1", no: 36, week: 8, title: "There is / There are", sub: "(~이 있다)", img: "assets/img/story-library.jpg",
      story: {
        title: "어떤 것이 '있다'고 말할 때는 There is / There are",
        lines: ["하나면 There is a book, 둘 이상이면 There are two books.", "셀 수 없는 명사에는 There is를 써요. There is water.", "There is a park near my house. 처럼 장소와 함께 자주 써요."],
        script: "어떤 것이 있다고 말할 때는 There is나 There are를 써요. 하나면 There is a book, 둘 이상이면 There are two books예요. 셀 수 없는 명사에는 There is를 쓰고, 장소와 함께 자주 써요.",
        sec: 51
      },
      quizTag: "there is / are",
      words: [
        { en: "there", ipa: "[ðer]", kr: "거기에", img: "assets/img/map.jpg", ex: "There is a park near my house.", exKr: "우리 집 근처에 공원이 있어요." },
        { en: "table", ipa: "[ˈteɪbl]", kr: "탁자", img: "assets/img/calendar.jpg", ex: "There is a book on the table.", exKr: "탁자 위에 책이 한 권 있어요." },
        { en: "water", ipa: "[ˈwɔːtər]", kr: "물", img: "assets/img/apple.jpg", ex: "There is water in the bottle.", exKr: "병에 물이 있어요." },
        { en: "tree", ipa: "[triː]", kr: "나무", img: "assets/img/flower.jpg", ex: "There are many trees in the park.", exKr: "공원에 나무가 많이 있어요." },
        { en: "picture", ipa: "[ˈpɪktʃər]", kr: "그림", img: "assets/img/camera.jpg", ex: "There is a picture on the wall.", exKr: "벽에 그림이 한 장 있어요." }
      ],
      practice: [
        { tokens: ["There", "is", "a", "book", "on", "the", "table."], kr: "탁자 위에 책이 한 권 있어요." },
        { tokens: ["There", "are", "many", "trees", "in", "the", "park."], kr: "공원에 나무가 많이 있어요." },
        { tokens: ["There", "is", "a", "school", "near", "my", "house."], kr: "우리 집 가까이에 학교가 있어요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "___ a book on the desk.", options: ["There is", "There are", "There am"], answer: 0, explain: "하나이므로 'There is'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "___ many trees in the park.", options: ["There are", "There is", "There am"], answer: 0, explain: "복수이므로 'There are'예요." },
        { q: "다음 중 올바른 문장은?", sentence: "There are two apples. · There is two apples. · There are a apple.", options: ["There are two apples.", "There is two apples.", "There are a apple."], answer: 0, explain: "'two apples'는 복수이므로 'There are'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "There ___ water in the bottle.", options: ["is", "are", "am"], answer: 0, explain: "water는 셀 수 없는 명사이므로 'is'를 써요." },
        { q: "다음 문장의 뜻은?", sentence: "There is a picture on the wall.", options: ["벽에 그림이 한 장 있어요.", "벽에 그림이 여러 장 있어요.", "그림이 벽을 덮고 있어요."], answer: 0, explain: "'There is'는 '~이 있다'는 뜻이에요." }
      ]
    },
    {
      id: "8-2", no: 37, week: 8, title: "비교 표현", sub: "(-er than · more than)", img: "assets/img/story-hiking.jpg",
      story: {
        title: "두 가지를 비교할 때는 -er 또는 more",
        lines: ["짧은 형용사에는 -er를, 긴 형용사에는 more를 붙여요.", "taller than, more important than처럼 than을 함께 써요.", "가장 좋은 것은 the best! 최상급도 기억해 둬요."],
        script: "두 가지를 비교할 때는 짧은 형용사에 er를 붙이거나 긴 형용사 앞에 more를 써요. taller than, more important than처럼 than을 함께 써요. 가장 좋은 것은 the best예요.",
        sec: 51
      },
      quizTag: "비교 표현",
      words: [
        { en: "than", ipa: "[ðæn]", kr: "~보다", img: "assets/img/compass.jpg", ex: "She is taller than me.", exKr: "그녀는 나보다 키가 커요." },
        { en: "more", ipa: "[mɔːr]", kr: "더", img: "assets/img/star.jpg", ex: "I need more time.", exKr: "나는 시간이 더 필요해요." },
        { en: "better", ipa: "[ˈbetər]", kr: "더 좋은", img: "assets/img/bulb.jpg", ex: "This is better than that.", exKr: "이것이 저것보다 좋아요." },
        { en: "best", ipa: "[best]", kr: "가장 좋은", img: "assets/img/trophy.jpg", ex: "She is my best friend.", exKr: "그녀는 나의 가장 친한 친구예요." },
        { en: "high", ipa: "[haɪ]", kr: "높은", img: "assets/img/plane.jpg", ex: "This mountain is very high.", exKr: "이 산은 매우 높아요." }
      ],
      practice: [
        { tokens: ["She", "is", "taller", "than", "me."], kr: "그녀는 나보다 키가 커요." },
        { tokens: ["This", "bag", "is", "better", "than", "that", "one."], kr: "이 가방이 저것보다 좋아요." },
        { tokens: ["Math", "is", "more", "important", "than", "art."], kr: "수학은 미술보다 더 중요해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "She is taller ___ me.", options: ["than", "then", "that"], answer: 0, explain: "비교할 때는 'than'을 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "This book is ___ interesting than that one.", options: ["more", "best", "very"], answer: 0, explain: "긴 형용사는 앞에 'more'를 붙여요." },
        { q: "'good'의 비교급은?", sentence: "good → ___", options: ["better", "gooder", "best"], answer: 0, explain: "'good'의 비교급은 'better'예요." },
        { q: "빈칸에 알맞은 것은? (키가 큰)", sentence: "He is ___ than his brother.", options: ["taller", "tallest", "tall"], answer: 0, explain: "비교급 'taller'를 써요." },
        { q: "다음 문장의 뜻은?", sentence: "This is better than that.", options: ["이것이 저것보다 좋아요.", "이것이 저것보다 나빠요.", "이것과 저것은 같아요."], answer: 0, explain: "'better than'은 '~보다 좋은'이에요." }
      ]
    },
    {
      id: "8-3", no: 38, week: 8, title: "긴 문장 만들기", sub: "(I think that ~ · because ~)", img: "assets/img/story-market.jpg",
      story: {
        title: "꾸밈말과 접속사를 붙여 긴 문장을 만들어요",
        lines: ["I think that ~, because ~를 활용하면 생각을 길게 말할 수 있어요.", "주어 + 동사 뼈대만 지키면 길어져도 무섭지 않아요.", "I think English is fun. I like this book because it is interesting."],
        script: "꾸밈말과 접속사를 붙여 긴 문장을 만들어 봐요. I think that, because를 활용하면 생각을 길게 말할 수 있어요. 주어와 동사 뼈대만 지키면 길어져도 무섭지 않아요.",
        sec: 51
      },
      quizTag: "긴 문장",
      words: [
        { en: "think", ipa: "[θɪŋk]", kr: "생각하다", img: "assets/img/bulb.jpg", ex: "I think English is fun.", exKr: "나는 영어가 재미있다고 생각해요." },
        { en: "idea", ipa: "[aɪˈdiːə]", kr: "생각 · 아이디어", img: "assets/img/star.jpg", ex: "What a good idea!", exKr: "정말 좋은 생각이야!" },
        { en: "story", ipa: "[ˈstɔːri]", kr: "이야기", img: "assets/img/books.jpg", ex: "This story is very interesting.", exKr: "이 이야기는 매우 흥미로워요." },
        { en: "world", ipa: "[wɜːrld]", kr: "세계", img: "assets/img/map.jpg", ex: "I want to travel around the world.", exKr: "나는 세계를 여행하고 싶어요." },
        { en: "wonderful", ipa: "[ˈwʌndərfl]", kr: "멋진", img: "assets/img/flower.jpg", ex: "What a wonderful day!", exKr: "정말 멋진 날이야!" }
      ],
      practice: [
        { tokens: ["I", "think", "English", "is", "fun."], kr: "나는 영어가 재미있다고 생각해요." },
        { tokens: ["I", "like", "this", "book", "because", "it", "is", "interesting."], kr: "나는 이 책이 흥미로워서 좋아해요." },
        { tokens: ["She", "is", "kind", "and", "she", "is", "also", "smart."], kr: "그녀는 친절하고 또 영리해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I think ___ English is fun.", options: ["that", "because", "what"], answer: 0, explain: "'I think that + 문장'으로 생각을 말해요." },
        { q: "빈칸에 알맞은 것은?", sentence: "I like this book ___ it is interesting.", options: ["because", "but", "when"], answer: 0, explain: "이유를 나타내므로 'because'가 알맞아요." },
        { q: "다음 중 올바른 문장은?", sentence: "I think he is kind. · I think he kind is. · I think is he kind.", options: ["I think he is kind.", "I think he kind is.", "I think is he kind."], answer: 0, explain: "'I think + 주어 + 동사' 순서예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "She is kind ___ smart.", options: ["and", "but", "because"], answer: 0, explain: "두 성격을 이어 주므로 'and'예요." },
        { q: "다음 문장의 뜻은?", sentence: "I want to travel around the world.", options: ["나는 세계를 여행하고 싶어요.", "나는 세계를 여행했어요.", "나는 세계가 넓다고 생각해요."], answer: 0, explain: "'want to + 동사원형'은 '~하고 싶다'예요." }
      ]
    },
    {
      id: "8-4", no: 39, week: 8, title: "실전 독해 문장", sub: "(주어와 동사 찾기)", img: "assets/img/story-school.jpg",
      story: {
        title: "짧은 글을 읽을 때는 주어와 동사를 먼저 찾아요",
        lines: ["모르는 단어는 앞뒤 문장으로 뜻을 짐작해 봐요.", "오늘 배운 문법으로 실제 문장을 해석해 봐요.", "Our class starts at nine. My hobby is drawing."],
        script: "짧은 글을 읽을 때는 주어와 동사를 먼저 찾아요. 모르는 단어는 앞뒤 문장으로 뜻을 짐작해 봐요. 오늘 배운 문법으로 실제 문장을 해석해 봐요.",
        sec: 49
      },
      quizTag: "독해",
      words: [
        { en: "class", ipa: "[klæs]", kr: "수업 · 반", img: "assets/img/backpack.jpg", ex: "Our class starts at nine.", exKr: "우리 반은 9시에 시작해요." },
        { en: "weekend", ipa: "[ˈwiːkend]", kr: "주말", img: "assets/img/calendar.jpg", ex: "I play soccer on weekends.", exKr: "나는 주말마다 축구를 해요." },
        { en: "hobby", ipa: "[ˈhɑːbi]", kr: "취미", img: "assets/img/palette.jpg", ex: "My hobby is drawing.", exKr: "나의 취미는 그림 그리기예요." },
        { en: "parents", ipa: "[ˈperənts]", kr: "부모님", img: "assets/img/heart.jpg", ex: "My parents are kind.", exKr: "나의 부모님은 친절하세요." },
        { en: "join", ipa: "[dʒɔɪn]", kr: "가입하다 · 참여하다", img: "assets/img/ticket.jpg", ex: "I want to join the club.", exKr: "나는 동아리에 가입하고 싶어요." }
      ],
      practice: [
        { tokens: ["Our", "class", "starts", "at", "nine."], kr: "우리 반은 9시에 시작해요." },
        { tokens: ["My", "hobby", "is", "drawing."], kr: "나의 취미는 그림 그리기예요." },
        { tokens: ["I", "play", "soccer", "on", "weekends."], kr: "나는 주말마다 축구를 해요." }
      ],
      quiz: [
        { q: "다음 글의 뜻으로 알맞은 것은?", sentence: "My hobby is drawing.", options: ["나의 취미는 그림 그리기예요.", "나는 그림을 그릴 수 없어요.", "나의 취미는 축구예요."], answer: 0, explain: "'hobby'는 '취미', 'drawing'은 '그림 그리기'예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "My parents ___ kind.", options: ["are", "is", "am"], answer: 0, explain: "'parents'는 복수이므로 'are'를 써요." },
        { q: "다음 문장에서 주어는?", sentence: "<u>Our class</u> starts at nine.", options: ["Our class", "starts", "nine"], answer: 0, explain: "'Our class'가 주어예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "I want to ___ the club.", options: ["join", "joins", "joining"], answer: 0, explain: "'want to + 동사원형'이에요." },
        { q: "다음 문장의 뜻은?", sentence: "I play soccer on weekends.", options: ["나는 주말마다 축구를 해요.", "나는 주말에 수영을 해요.", "나는 매일 축구를 해요."], answer: 0, explain: "'on weekends'는 '주말마다'라는 뜻이에요." }
      ]
    },
    {
      id: "8-5", no: 40, week: 8, title: "최종 총정리", sub: "(8주 여정의 마무리)", img: "assets/img/story-boy.jpg",
      story: {
        title: "8주 동안 영어 문장의 뼈대부터 긴 문장까지 달려왔어요",
        lines: ["주어 + 동사, 시제, 부정문·의문문, 비교 표현까지 모두 내 것이 됐어요.", "이제 중학교 영어가 기다리고 있어요.", "You can do it! 넌 할 수 있어!"],
        script: "8주 동안 영어 문장의 뼈대부터 긴 문장까지 달려왔어요. 주어와 동사, 시제, 부정문과 의문문, 비교 표현까지 모두 내 것이 됐어요. 이제 중학교 영어가 기다리고 있어요. You can do it!",
        sec: 54
      },
      quizTag: "최종 총정리",
      words: [
        { en: "journey", ipa: "[ˈdʒɜːrni]", kr: "여정", img: "assets/img/compass.jpg", ex: "Our English journey starts now.", exKr: "우리의 영어 여정이 지금 시작돼요." },
        { en: "proud", ipa: "[praʊd]", kr: "자랑스러운", img: "assets/img/star.jpg", ex: "I am proud of you.", exKr: "나는 네가 자랑스러워." },
        { en: "challenge", ipa: "[ˈtʃælɪndʒ]", kr: "도전", img: "assets/img/trophy.jpg", ex: "Every challenge makes me stronger.", exKr: "모든 도전은 나를 더 강하게 만들어요." },
        { en: "goal", ipa: "[ɡoʊl]", kr: "목표", img: "assets/img/soccer.jpg", ex: "My goal is to read English books.", exKr: "나의 목표는 영어책을 읽는 거예요." },
        { en: "confident", ipa: "[ˈkɑːnfɪdənt]", kr: "자신감 있는", img: "assets/img/bulb.jpg", ex: "I am confident and brave.", exKr: "나는 자신감 있고 용감해요." }
      ],
      practice: [
        { tokens: ["I", "am", "confident", "and", "brave."], kr: "나는 자신감 있고 용감해요." },
        { tokens: ["Every", "challenge", "makes", "me", "stronger."], kr: "모든 도전은 나를 더 강하게 만들어요." },
        { tokens: ["You", "can", "do", "it!"], kr: "넌 할 수 있어!" }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "She ___ English every day.", options: ["studies", "study", "studied"], answer: 0, explain: "'every day'는 현재시제, 3인칭 단수는 'studies'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ to school by bike yesterday.", options: ["went", "go", "will go"], answer: 0, explain: "'yesterday'가 있으므로 과거형 'went'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "___ you like music?", options: ["Do", "Does", "Are"], answer: 0, explain: "'you'에는 'Do'를 써요." },
        { q: "다음 중 올바른 문장은?", sentence: "She is taller than me. · She is taller then me. · She is more tall than me.", options: ["She is taller than me.", "She is taller then me.", "She is more tall than me."], answer: 0, explain: "비교급은 'taller than'이에요." },
        { q: "빈칸에 알맞은 것은?", sentence: "I am ___ of you.", options: ["proud", "proudly", "pride"], answer: 0, explain: "'be proud of'는 '~을 자랑스러워하다'예요." }
      ]
    }
  ]
}
);
