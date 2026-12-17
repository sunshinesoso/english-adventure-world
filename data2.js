(window.EAW_WEEKS = window.EAW_WEEKS || []).push(
{
  id: 3, title: "문장 만들기", img: "assets/img/w3.jpg", tagline: "꾸밈말을 붙여 문장을 풍성하게",
  lessons: [
    {
      id: "3-1", no: 11, week: 3, title: "형용사로 꾸미기", sub: "(어떤? 명사 앞에)", img: "assets/img/story-desk.jpg",
      story: {
        title: "명사 앞에 형용사를 붙여요",
        lines: ["명사 앞에 형용사를 붙이면 명사가 더 자세해져요.", "a cute cat, a tall building처럼 '어떤'을 나타내요.", "형용사는 명사 뒤가 아니라 앞에 온다는 점을 기억해요."],
        script: "명사 앞에 형용사를 붙이면 명사가 더 자세해져요. a cute cat, a tall building처럼 어떤인지 나타내요. 형용사는 명사 뒤가 아니라 앞에 온다는 점을 기억해요.",
        sec: 50
      },
      quizTag: "형용사",
      words: [
        { en: "cute", ipa: "[kjuːt]", kr: "귀여운", img: "assets/img/heart.jpg", ex: "The cat is cute.", exKr: "고양이는 귀여워요." },
        { en: "long", ipa: "[lɔːŋ]", kr: "긴", img: "assets/img/pencil.jpg", ex: "This pencil is long.", exKr: "이 연필은 길어요." },
        { en: "delicious", ipa: "[dɪˈlɪʃəs]", kr: "맛있는", img: "assets/img/burger.jpg", ex: "The pizza is delicious.", exKr: "그 피자는 맛있어요." },
        { en: "pretty", ipa: "[ˈprɪti]", kr: "예쁜", img: "assets/img/flower.jpg", ex: "The flower is pretty.", exKr: "꽃이 예뻐요." },
        { en: "tall", ipa: "[tɔːl]", kr: "키가 큰", img: "assets/img/trophy.jpg", ex: "He is a tall boy.", exKr: "그는 키가 큰 소년이에요." }
      ],
      practice: [
        { tokens: ["She", "has", "a", "cute", "cat."], kr: "그녀는 귀여운 고양이를 키워요." },
        { tokens: ["The", "pizza", "is", "delicious."], kr: "그 피자는 맛있어요." },
        { tokens: ["He", "is", "a", "tall", "boy."], kr: "그는 키가 큰 소년이에요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은? (귀여운)", sentence: "I have a ___ cat.", options: ["cute", "cutely", "cut"], answer: 0, explain: "명사를 꾸미는 형용사 'cute'가 알맞아요." },
        { q: "다음 중 올바른 문장은?", sentence: "She has a small bag. · She has a bag small. · She small has a bag.", options: ["She has a small bag.", "She has a bag small.", "She small has a bag."], answer: 0, explain: "형용사는 명사 앞에 와요." },
        { q: "밑줄 친 형용사가 꾸미는 명사는?", sentence: "I like the <u>blue</u> sky.", options: ["sky", "I", "like"], answer: 0, explain: "'blue'가 꾸미는 명사는 'sky'예요." },
        { q: "'delicious'의 뜻은 무엇일까요?", sentence: "delicious", options: ["맛있는", "긴", "귀여운"], answer: 0, explain: "'delicious'는 '맛있는'이에요." },
        { q: "빈칸에 알맞은 말은? (긴)", sentence: "This pencil is ___.", options: ["long", "delicious", "pretty"], answer: 0, explain: "'긴'은 'long'이에요." }
      ]
    },
    {
      id: "3-2", no: 12, week: 3, title: "부사로 꾸미기", sub: "(동사 · 형용사를 더 자세히)", img: "assets/img/story-hiking.jpg",
      story: {
        title: "부사는 동사와 형용사를 더 자세히 설명해요",
        lines: ["부사는 동사나 형용사를 더 자세히 설명해요.", "quickly(빠르게), very(매우)처럼 '-ly'로 끝나는 경우가 많아요.", "He runs quickly. She is very kind. 처럼 써요."],
        script: "부사는 동사나 형용사를 더 자세히 설명해요. quickly, very처럼 ly로 끝나는 경우가 많아요. He runs quickly. She is very kind. 처럼 써요.",
        sec: 49
      },
      quizTag: "부사",
      words: [
        { en: "quickly", ipa: "[ˈkwɪkli]", kr: "빠르게", img: "assets/img/shoes.jpg", ex: "He runs quickly.", exKr: "그는 빠르게 달려요." },
        { en: "slowly", ipa: "[ˈsloʊli]", kr: "천천히", img: "assets/img/bike.jpg", ex: "He walks slowly.", exKr: "그는 천천히 걸어요." },
        { en: "very", ipa: "[ˈveri]", kr: "매우", img: "assets/img/star.jpg", ex: "She is very kind.", exKr: "그녀는 매우 친절해요." },
        { en: "well", ipa: "[wel]", kr: "잘", img: "assets/img/trophy.jpg", ex: "She sings well.", exKr: "그녀는 노래를 잘 불러요." },
        { en: "loudly", ipa: "[ˈlaʊdli]", kr: "크게", img: "assets/img/music.jpg", ex: "Please don't talk loudly.", exKr: "크게 말하지 마세요." }
      ],
      practice: [
        { tokens: ["She", "sings", "very", "well."], kr: "그녀는 노래를 아주 잘해요." },
        { tokens: ["He", "walks", "slowly."], kr: "그는 천천히 걸어요." },
        { tokens: ["They", "study", "English", "hard."], kr: "그들은 영어를 열심히 공부해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은? (빠르게)", sentence: "He runs ___.", options: ["quickly", "quick", "quickness"], answer: 0, explain: "동사를 꾸미는 부사 'quickly'가 알맞아요." },
        { q: "다음 중 부사는 무엇일까요?", sentence: "happy · very · boy", options: ["happy", "very", "boy"], answer: 1, explain: "'very'는 '매우'라는 부사예요." },
        { q: "밑줄 친 부사가 꾸미는 말은?", sentence: "<u>very</u> kind", options: ["kind", "very", "is"], answer: 0, explain: "'very'는 형용사 'kind'를 꾸며요." },
        { q: "올바른 문장은 무엇일까요?", sentence: "She sings well. · She sings goodly. · She well sings.", options: ["She sings well.", "She sings goodly.", "She well sings."], answer: 0, explain: "'잘'은 부사 'well'을 써요." },
        { q: "'천천히'를 영어로 쓴 것은?", sentence: "천천히", options: ["slowly", "loudly", "quickly"], answer: 0, explain: "'천천히'는 'slowly'예요." }
      ]
    },
    {
      id: "3-3", no: 13, week: 3, title: "전치사구 붙이기", sub: "(in · on · under)", img: "assets/img/story-park.jpg",
      story: {
        title: "전치사로 장소를 콕 집어 말해요",
        lines: ["전치사(in, on, under, at)는 명사와 함께 장소나 때를 나타내요.", "in the box, on the desk, under the tree처럼 붙여 써요.", "문장 뒤에 전치사구를 붙이면 장소가 더 분명해져요."],
        script: "전치사 in, on, under는 명사와 함께 장소나 때를 나타내요. in the box, on the desk, under the tree처럼 붙여 써요. 문장 뒤에 전치사구를 붙이면 장소가 더 분명해져요.",
        sec: 51
      },
      quizTag: "전치사",
      words: [
        { en: "in", ipa: "[ɪn]", kr: "~ 안에", img: "assets/img/gift.jpg", ex: "The gift is in the box.", exKr: "선물은 상자 안에 있어요." },
        { en: "on", ipa: "[ɑːn]", kr: "~ 위에", img: "assets/img/books.jpg", ex: "The book is on the desk.", exKr: "책은 책상 위에 있어요." },
        { en: "under", ipa: "[ˈʌndər]", kr: "~ 아래에", img: "assets/img/umbrella.jpg", ex: "The cat is under the table.", exKr: "고양이는 탁자 아래에 있어요." },
        { en: "next", ipa: "[nekst]", kr: "바로 옆에(의)", img: "assets/img/map.jpg", ex: "The bank is next to the school.", exKr: "은행은 학교 바로 옆에 있어요." },
        { en: "between", ipa: "[bɪˈtwiːn]", kr: "~ 사이에", img: "assets/img/compass.jpg", ex: "The pencil is between the books.", exKr: "연필은 책들 사이에 있어요." }
      ],
      practice: [
        { tokens: ["The", "cat", "is", "under", "the", "desk."], kr: "고양이는 책상 아래에 있어요." },
        { tokens: ["My", "bag", "is", "on", "the", "chair."], kr: "내 가방은 의자 위에 있어요." },
        { tokens: ["She", "sits", "next", "to", "me."], kr: "그녀는 내 옆에 앉아요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 말은? (위에)", sentence: "The book is ___ the desk.", options: ["on", "under", "in"], answer: 0, explain: "'~ 위에'는 'on'이에요." },
        { q: "빈칸에 알맞은 말은? (안에)", sentence: "The cat is ___ the box.", options: ["in", "on", "next"], answer: 0, explain: "'~ 안에'는 'in'이에요." },
        { q: "'~ 아래에'를 뜻하는 전치사는?", sentence: "under · on · between", options: ["under", "on", "between"], answer: 0, explain: "'under'가 '~ 아래에'예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "The bank is ___ to the school.", options: ["next", "under", "in"], answer: 0, explain: "'바로 옆에'는 'next to'예요." },
        { q: "다음 문장의 뜻은?", sentence: "The pencil is between the books.", options: ["연필은 책들 사이에 있어요.", "연필은 책 위에 있어요.", "연필은 책 아래에 있어요."], answer: 0, explain: "'between'은 '~ 사이에'라는 뜻이에요." }
      ]
    },
    {
      id: "3-4", no: 14, week: 3, title: "접속사 and · but", sub: "(그리고 · 하지만)", img: "assets/img/story-market.jpg",
      story: {
        title: "and와 but으로 문장을 이어요",
        lines: ["and는 '그리고', but은 '하지만'이라는 뜻이에요.", "I like apples and bananas. She is young but brave.", "두 문장을 하나로 이어 줄 때도 and와 but을 써요."],
        script: "and는 그리고, but은 하지만이라는 뜻이에요. I like apples and bananas. She is young but brave. 두 문장을 하나로 이어 줄 때도 and와 but을 써요.",
        sec: 47
      },
      quizTag: "접속사",
      words: [
        { en: "and", ipa: "[ænd]", kr: "그리고", img: "assets/img/gift.jpg", ex: "I like apples and bananas.", exKr: "나는 사과와 바나나를 좋아해요." },
        { en: "but", ipa: "[bʌt]", kr: "하지만", img: "assets/img/umbrella.jpg", ex: "I am tired but happy.", exKr: "나는 피곤하지만 행복해요." },
        { en: "also", ipa: "[ˈɔːlsoʊ]", kr: "또한", img: "assets/img/star.jpg", ex: "I also like soccer.", exKr: "나는 축구도 좋아해요." },
        { en: "because", ipa: "[bɪˈkɔːz]", kr: "왜냐하면", img: "assets/img/compass.jpg", ex: "I stay home because it is raining.", exKr: "비가 와서 나는 집에 있어요." },
        { en: "so", ipa: "[soʊ]", kr: "그래서", img: "assets/img/bulb.jpg", ex: "It is cold, so wear a coat.", exKr: "추워요, 그래서 코트를 입으세요." }
      ],
      practice: [
        { tokens: ["I", "like", "apples", "and", "bananas."], kr: "나는 사과와 바나나를 좋아해요." },
        { tokens: ["She", "is", "young", "but", "brave."], kr: "그녀는 어리지만 용감해요." },
        { tokens: ["I", "am", "tired,", "but", "I", "am", "happy."], kr: "나는 피곤하지만 행복해요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 말은? (그리고)", sentence: "I like dogs ___ cats.", options: ["and", "but", "so"], answer: 0, explain: "'그리고'는 'and'예요." },
        { q: "빈칸에 알맞은 말은? (하지만)", sentence: "He is young ___ brave.", options: ["but", "and", "also"], answer: 0, explain: "'하지만'은 'but'이에요." },
        { q: "빈칸에 알맞은 말은?", sentence: "It is raining. ___ I take my umbrella.", options: ["So", "But", "And"], answer: 0, explain: "그래서 우산을 챈다는 뜻이므로 'So'가 알맞아요." },
        { q: "빈칸에 알맞은 말은?", sentence: "I stayed home ___ I was sick.", options: ["because", "but", "and"], answer: 0, explain: "이유를 나타내므로 'because'가 알맞아요." },
        { q: "다음 중 올바른 문장은?", sentence: "She is smart and kind. · She is smart but kind and. · And she smart is kind.", options: ["She is smart and kind.", "She is smart but kind and.", "And she smart is kind."], answer: 0, explain: "'그리고'의 의미로 두 성격을 이을 때는 'and'를 써요." }
      ]
    },
    {
      id: "3-5", no: 15, week: 3, title: "문장 만들기 복습", sub: "(3주차 총정리)", img: "assets/img/story-beach.jpg",
      story: {
        title: "꾸밈말로 문장을 풍성하게 만들어요",
        lines: ["이제 형용사, 부사, 전치사, 접속사로 문장을 풍성하게 만들어요.", "'She is a very kind teacher.'처럼 꾸밈말을 추가해 봐요.", "주어 + 동사 순서는 절대 잊지 마세요."],
        script: "이제 형용사, 부사, 전치사, 접속사로 문장을 풍성하게 만들어요. She is a very kind teacher. 처럼 꾸밈말을 추가해 봐요. 주어와 동사 순서는 절대 잊지 마세요.",
        sec: 50
      },
      quizTag: "문장 만들기",
      words: [
        { en: "beautiful", ipa: "[ˈbjuːtɪfl]", kr: "아름다운", img: "assets/img/flower.jpg", ex: "The beach is beautiful.", exKr: "그 해변은 아름다워요." },
        { en: "sunny", ipa: "[ˈsʌni]", kr: "햇볕이 좋은", img: "assets/img/bulb.jpg", ex: "It is a sunny day.", exKr: "햇볕이 좋은 날이에요." },
        { en: "beach", ipa: "[biːtʃ]", kr: "해변", img: "assets/img/map.jpg", ex: "We go to the beach in summer.", exKr: "우리는 여름에 해변에 가요." },
        { en: "photo", ipa: "[ˈfoʊtoʊ]", kr: "사진", img: "assets/img/camera.jpg", ex: "This is a photo of my family.", exKr: "이것은 우리 가족 사진이에요." },
        { en: "fun", ipa: "[fʌn]", kr: "재미있는", img: "assets/img/gamepad.jpg", ex: "The game is fun.", exKr: "그 게임은 재미있어요." }
      ],
      practice: [
        { tokens: ["The", "beach", "is", "very", "beautiful."], kr: "그 해변은 매우 아름다워요." },
        { tokens: ["She", "takes", "a", "photo", "with", "her", "camera."], kr: "그녀는 카메라로 사진을 찍어요." },
        { tokens: ["We", "play", "on", "the", "sunny", "beach."], kr: "우리는 맑은 해변에서 놀아요." }
      ],
      quiz: [
        { q: "다음 중 올바른 문장은?", sentence: "She is a very kind teacher. · She is very a kind teacher. · She very kind is a teacher.", options: ["She is a very kind teacher.", "She is very a kind teacher.", "She very kind is a teacher."], answer: 0, explain: "형용사 'kind'가 명사 'teacher' 앞에 와요." },
        { q: "빈칸에 알맞은 말은? (아름다운)", sentence: "The beach is ___.", options: ["beautiful", "beautifully", "beauty"], answer: 0, explain: "'beautiful'은 형용사예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "We go ___ the beach in summer.", options: ["to", "on", "in"], answer: 0, explain: "'~에 가다'는 'go to ~'예요." },
        { q: "빈칸에 알맞은 말은?", sentence: "I have a dog ___ a cat.", options: ["and", "but", "so"], answer: 0, explain: "둘 다 있다는 뜻이므로 'and'를 써요." },
        { q: "다음 문장의 뜻으로 알맞은 것은?", sentence: "This is a photo of my family.", options: ["이것은 우리 가족 사진이에요.", "우리 가족은 해변에 가요.", "이 사진은 아주 오래됐어요."], answer: 0, explain: "'a photo of ~'는 '~의 사진'이에요." }
      ]
    }
  ]
},
{
  id: 4, title: "부정문과 의문문", img: "assets/img/w4.jpg", tagline: "not을 붙이고, do를 앞세우고",
  lessons: [
    {
      id: "4-1", no: 16, week: 4, title: "be동사 부정문", sub: "(isn't · aren't)", img: "assets/img/story-classroom.jpg",
      story: {
        title: "be동사 뒤에 not을 붙여요",
        lines: ["be동사 뒤에 not을 붙이면 '~이 아니다'라는 부정문이 돼요.", "is not = isn't, are not = aren't, am not은 줄이지 않아요.", "I am not tired. She isn't angry. 처럼 써요."],
        script: "be동사 뒤에 not을 붙이면 이 아니다라는 부정문이 돼요. is not은 isn't, are not은 aren't로 줄여요. am not은 줄이지 않아요. I am not tired. She isn't angry.",
        sec: 52
      },
      quizTag: "be동사 부정문",
      words: [
        { en: "busy", ipa: "[ˈbɪzi]", kr: "바쁜", img: "assets/img/calendar.jpg", ex: "She is busy.", exKr: "그녀는 바빠요." },
        { en: "tired", ipa: "[ˈtaɪərd]", kr: "피곤한", img: "assets/img/clock.jpg", ex: "I am tired.", exKr: "나는 피곤해요." },
        { en: "wrong", ipa: "[rɔːŋ]", kr: "틀린", img: "assets/img/pencil.jpg", ex: "This answer is wrong.", exKr: "이 답은 틀렸어요." },
        { en: "hungry", ipa: "[ˈhʌŋɡri]", kr: "배고픈", img: "assets/img/burger.jpg", ex: "I am not hungry.", exKr: "나는 배고프지 않아요." },
        { en: "ready", ipa: "[ˈredi]", kr: "준비된", img: "assets/img/backpack.jpg", ex: "Are you ready?", exKr: "준비됐니?" }
      ],
      practice: [
        { tokens: ["I", "am", "not", "busy", "today."], kr: "나는 오늘 바쁘지 않아요." },
        { tokens: ["She", "is", "not", "angry."], kr: "그녀는 화나지 않았어요." },
        { tokens: ["They", "are", "not", "at", "home."], kr: "그들은 집에 없어요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ not tired.", options: ["am", "is", "are"], answer: 0, explain: "'I'에는 'am'을 써요." },
        { q: "다음 문장을 바르게 줄인 것은?", sentence: "She is not a student.", options: ["She isn't a student.", "She aren't a student.", "She amn't a student."], answer: 0, explain: "is not은 'isn't'로 줄여요." },
        { q: "빈칸에 알맞은 것은?", sentence: "They ___ not at school.", options: ["are", "is", "am"], answer: 0, explain: "'They'에는 'are'를 써요." },
        { q: "다음 중 올바른 문장은?", sentence: "He isn't hungry. · He aren't hungry. · He amn't hungry.", options: ["He isn't hungry.", "He aren't hungry.", "He amn't hungry."], answer: 0, explain: "'He'에는 'isn't'를 써요." },
        { q: "다음 문장의 뜻은?", sentence: "I am not busy today.", options: ["나는 오늘 바쁘지 않아요.", "나는 오늘 바빠요.", "나는 오늘 피곤해요."], answer: 0, explain: "not이 들어가 '바쁘지 않다'는 뜻이 돼요." }
      ]
    },
    {
      id: "4-2", no: 17, week: 4, title: "be동사 의문문", sub: "(Are you ~? Is she ~?)", img: "assets/img/story-school.jpg",
      story: {
        title: "be동사를 문장 맨 앞으로 보내요",
        lines: ["be동사를 문장 맨 앞으로 보내면 '~인가요?'라는 의문문이 돼요.", "Are you a student? Is he your brother?", "대답은 Yes, I am. / No, I'm not.으로 해요."],
        script: "be동사를 문장 맨 앞으로 보내면 의문문이 돼요. Are you a student? Is he your brother? 대답은 Yes, I am. 또는 No, I'm not.으로 해요.",
        sec: 48
      },
      quizTag: "be동사 의문문",
      words: [
        { en: "question", ipa: "[ˈkwestʃən]", kr: "질문", img: "assets/img/pencil.jpg", ex: "May I ask a question?", exKr: "질문 하나 해도 될까요?" },
        { en: "answer", ipa: "[ˈænsər]", kr: "대답", img: "assets/img/letter.jpg", ex: "Please answer the question.", exKr: "질문에 대답해 주세요." },
        { en: "ask", ipa: "[æsk]", kr: "묻다", img: "assets/img/compass.jpg", ex: "Can I ask you something?", exKr: "뭐 좀 물어봐도 될까요?" },
        { en: "sure", ipa: "[ʃʊr]", kr: "물론", img: "assets/img/trophy.jpg", ex: "Sure, no problem.", exKr: "물론이지, 문제없어." },
        { en: "no", ipa: "[noʊ]", kr: "아니요", img: "assets/img/umbrella.jpg", ex: "No, I'm not.", exKr: "아니요, 아니에요." }
      ],
      practice: [
        { tokens: ["Are", "you", "a", "student?"], kr: "너는 학생이니?" },
        { tokens: ["Is", "she", "your", "teacher?"], kr: "그녀는 너의 선생님이니?" },
        { tokens: ["Are", "they", "at", "home?"], kr: "그들은 집에 있니?" }
      ],
      quiz: [
        { q: "다음 문장을 의문문으로 바르게 바꾼 것은?", sentence: "She is your sister.", options: ["Is she your sister?", "She is your sister?", "Does she your sister?"], answer: 0, explain: "be동사 'is'를 문장 앞으로 보내요." },
        { q: "'Are you a student?'에 알맞은 대답은?", sentence: "Are you a student?", options: ["Yes, I am.", "Yes, I do.", "Yes, she is."], answer: 0, explain: "'Are you ~?'에는 'Yes, I am.'으로 대답해요." },
        { q: "빈칸에 알맞은 것은?", sentence: "___ he your brother?", options: ["Is", "Are", "Am"], answer: 0, explain: "'he'에는 'Is'를 써요." },
        { q: "'Is she your teacher?'의 알맞은 부정 대답은?", sentence: "Is she your teacher?", options: ["No, she isn't.", "No, she aren't.", "No, I am not."], answer: 0, explain: "'Is she ~?'에는 'No, she isn't.'로 대답해요." },
        { q: "다음 중 올바른 의문문은?", sentence: "Are they happy? · Are they happy. · They happy are?", options: ["Are they happy?", "Are they happy.", "They happy are?"], answer: 0, explain: "be동사가 문장 앞에 와야 하고 물음표를 붙여요." }
      ]
    },
    {
      id: "4-3", no: 18, week: 4, title: "일반동사 부정문", sub: "(don't · doesn't)", img: "assets/img/story-desk.jpg",
      story: {
        title: "동사 앞에 don't / doesn't를 넣어요",
        lines: ["일반동사 부정문은 동사 앞에 don't 또는 doesn't를 넣어요.", "I don't like coffee. He doesn't like coffee.", "doesn't를 쓰면 동사에는 -s를 붙이지 않아요."],
        script: "일반동사 부정문은 동사 앞에 don't 또는 doesn't를 넣어요. I don't like coffee. He doesn't like coffee. doesn't를 쓰면 동사에는 s를 붙이지 않아요.",
        sec: 50
      },
      quizTag: "일반동사 부정문",
      words: [
        { en: "breakfast", ipa: "[ˈbrekfəst]", kr: "아침 식사", img: "assets/img/burger.jpg", ex: "I don't eat breakfast.", exKr: "나는 아침을 먹지 않아요." },
        { en: "milk", ipa: "[mɪlk]", kr: "우유", img: "assets/img/apple.jpg", ex: "She doesn't drink milk.", exKr: "그녀는 우유를 마시지 않아요." },
        { en: "walk", ipa: "[wɔːk]", kr: "걷다", img: "assets/img/shoes.jpg", ex: "I don't walk to school.", exKr: "나는 학교에 걸어가지 않아요." },
        { en: "watch", ipa: "[wɑːtʃ]", kr: "보다", img: "assets/img/ticket.jpg", ex: "We watch movies on weekends.", exKr: "우리는 주말에 영화를 봐요." },
        { en: "TV", ipa: "[ˌtiːˈviː]", kr: "텔레비전", img: "assets/img/camera.jpg", ex: "He doesn't watch TV.", exKr: "그는 TV를 보지 않아요." }
      ],
      practice: [
        { tokens: ["I", "don't", "like", "coffee."], kr: "나는 커피를 좋아하지 않아요." },
        { tokens: ["He", "doesn't", "watch", "TV."], kr: "그는 TV를 보지 않아요." },
        { tokens: ["They", "don't", "walk", "to", "school."], kr: "그들은 학교에 걸어가지 않아요." }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ like coffee.", options: ["don't", "doesn't", "isn't"], answer: 0, explain: "주어 'I'에는 'don't'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "She ___ eat breakfast.", options: ["doesn't", "don't", "isn't"], answer: 0, explain: "주어 'She'에는 'doesn't'를 써요." },
        { q: "다음 중 올바른 문장은?", sentence: "He doesn't like music. · He doesn't likes music. · He don't like music.", options: ["He doesn't like music.", "He doesn't likes music.", "He don't like music."], answer: 0, explain: "doesn't 뒤에는 동사원형 'like'를 써요." },
        { q: "다음 문장을 바르게 고친 것은?", sentence: "They doesn't play soccer.", options: ["They don't play soccer.", "They doesn't plays soccer.", "They don't plays soccer."], answer: 0, explain: "'They'에는 'don't'를 쓰고 동사원형을 써요." },
        { q: "다음 문장의 뜻은?", sentence: "She doesn't drink milk.", options: ["그녀는 우유를 마시지 않아요.", "그녀는 우유를 마셔요.", "그녀는 우유를 좋아해요."], answer: 0, explain: "doesn't가 들어 '마시지 않다'는 뜻이에요." }
      ]
    },
    {
      id: "4-4", no: 19, week: 4, title: "일반동사 의문문", sub: "(Do you ~? Does he ~?)", img: "assets/img/story-park.jpg",
      story: {
        title: "문장 앞에 Do 또는 Does를 넣어요",
        lines: ["일반동사 의문문은 문장 앞에 Do 또는 Does를 넣어요.", "Do you like pizza? Does he play soccer?", "대답은 Yes, I do. / No, she doesn't.처럼 해요."],
        script: "일반동사 의문문은 문장 앞에 Do 또는 Does를 넣어요. Do you like pizza? Does he play soccer? 대답은 Yes, I do. 또는 No, she doesn't.처럼 해요.",
        sec: 48
      },
      quizTag: "일반동사 의문문",
      words: [
        { en: "want", ipa: "[wɑːnt]", kr: "원하다", img: "assets/img/gift.jpg", ex: "Do you want a gift?", exKr: "선물을 원하니?" },
        { en: "know", ipa: "[noʊ]", kr: "알다", img: "assets/img/books.jpg", ex: "Do you know the answer?", exKr: "너는 답을 아니?" },
        { en: "live", ipa: "[lɪv]", kr: "살다", img: "assets/img/compass.jpg", ex: "Where do you live?", exKr: "너는 어디에 사니?" },
        { en: "help", ipa: "[help]", kr: "돕다", img: "assets/img/heart.jpg", ex: "Do you help your mom?", exKr: "엄마를 도와드리니?" },
        { en: "start", ipa: "[stɑːrt]", kr: "시작하다", img: "assets/img/bulb.jpg", ex: "Does the class start at nine?", exKr: "수업은 9시에 시작하니?" }
      ],
      practice: [
        { tokens: ["Do", "you", "like", "pizza?"], kr: "너는 피자를 좋아하니?" },
        { tokens: ["Does", "he", "play", "soccer?"], kr: "그는 축구를 하니?" },
        { tokens: ["Do", "they", "live", "in", "Seoul?"], kr: "그들은 서울에 사니?" }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "___ you like pizza?", options: ["Do", "Does", "Are"], answer: 0, explain: "'you'에는 'Do'를 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "___ she play soccer?", options: ["Does", "Do", "Is"], answer: 0, explain: "'she'에는 'Does'를 써요." },
        { q: "다음 중 올바른 문장은?", sentence: "Does he know the answer? · Does he knows the answer? · Do he know the answer?", options: ["Does he know the answer?", "Does he knows the answer?", "Do he know the answer?"], answer: 0, explain: "Does 뒤에는 동사원형을 써요." },
        { q: "'Do they live in Seoul?'의 알맞은 대답은?", sentence: "Do they live in Seoul?", options: ["Yes, they do.", "Yes, they are.", "Yes, they does."], answer: 0, explain: "'Do they ~?'에는 'Yes, they do.'로 대답해요." },
        { q: "다음 문장을 의문문으로 바꾼 것은?", sentence: "She wants a gift.", options: ["Does she want a gift?", "Do she want a gift?", "Does she wants a gift?"], answer: 0, explain: "Does를 앞에 쓰고 동사는 원형 'want'로 바꿔요." }
      ]
    },
    {
      id: "4-5", no: 20, week: 4, title: "부정문 · 의문문 복습", sub: "(4주차 총정리)", img: "assets/img/story-library.jpg",
      story: {
        title: "부정문과 의문문을 한 번에 정리해요",
        lines: ["be동사는 not을 뒤에, 일반동사는 do/does를 앞에!", "헷갈린다고 느껴지면 주어와 동사를 먼저 찾아봐요.", "Is she your teacher? / I don't need a pencil."],
        script: "오늘은 be동사와 일반동사의 부정문과 의문문을 한 번에 정리해요. be동사는 not을 뒤에, 일반동사는 do와 does를 앞에 써요. 주어와 동사를 먼저 찾아보면 헷갈리지 않아요.",
        sec: 52
      },
      quizTag: "부정문 · 의문문",
      words: [
        { en: "borrow", ipa: "[ˈbɑːroʊ]", kr: "빌리다", img: "assets/img/books.jpg", ex: "I borrow books every week.", exKr: "나는 매주 책을 빌려요." },
        { en: "finish", ipa: "[ˈfɪnɪʃ]", kr: "끝내다", img: "assets/img/pencil.jpg", ex: "I finish my homework.", exKr: "나는 숙제를 끝내요." },
        { en: "wait", ipa: "[weɪt]", kr: "기다리다", img: "assets/img/clock.jpg", ex: "Please wait a moment.", exKr: "잠깐만 기다려 주세요." },
        { en: "need", ipa: "[niːd]", kr: "필요하다", img: "assets/img/backpack.jpg", ex: "I need a pencil.", exKr: "나는 연필이 필요해요." },
        { en: "try", ipa: "[traɪ]", kr: "노력하다 · 시도하다", img: "assets/img/shoes.jpg", ex: "Try your best!", exKr: "최선을 다해 봐!" }
      ],
      practice: [
        { tokens: ["Do", "you", "need", "a", "pencil?"], kr: "연필 필요하니?" },
        { tokens: ["I", "don't", "walk", "to", "school."], kr: "나는 학교에 걸어가지 않아요." },
        { tokens: ["Is", "she", "your", "teacher?"], kr: "그녀는 너의 선생님이니?" }
      ],
      quiz: [
        { q: "빈칸에 알맞은 것은?", sentence: "___ she your teacher?", options: ["Is", "Does", "Do"], answer: 0, explain: "be동사 'is'를 앞에 써요." },
        { q: "빈칸에 알맞은 것은?", sentence: "I ___ need a pencil.", options: ["don't", "doesn't", "isn't"], answer: 0, explain: "'I'에는 'don't'를 써요." },
        { q: "다음 중 올바른 문장은?", sentence: "Does he need a pen? · Does he needs a pen? · Is he need a pen?", options: ["Does he need a pen?", "Does he needs a pen?", "Is he need a pen?"], answer: 0, explain: "일반동사 의문문은 'Does + 주어 + 동사원형'이에요." },
        { q: "다음 문장의 뜻은?", sentence: "I finish my homework.", options: ["나는 숙제를 끝내요.", "나는 숙제를 안 해요.", "나는 숙제를 좋아해요."], answer: 0, explain: "'finish'는 '끝내다'예요." },
        { q: "빈칸에 알맞은 것은?", sentence: "They ___ not at home.", options: ["are", "is", "do"], answer: 0, explain: "'They'에는 'are'를 써서 'are not'이 돼요." }
      ]
    }
  ]
}
);
