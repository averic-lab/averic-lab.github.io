#!/usr/bin/env python3
"""lang/<언어>.json 과 앱 캡처용 sample.<언어>.json 만들기(ko 는 손으로 확정한 것이라 만들지 않는다).

앱·서버에 이미 있는 말(버튼 이름, 알림, 나를 위한 안부 소개)은 번역 파일에서 그대로 읽는다. 여기에는 영상에만 있는 자막만 적는다.
    python3 tools/gen_lang.py            # 19개 언어
"""
import importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PRJ = os.path.abspath(os.path.join(HERE, '../../..'))
APP = PRJ + '/kr.co.anbucheck'
LOC = {'en': 'en_us', 'ja': 'ja_jp', 'zh-CN': 'zh_cn', 'zh-TW': 'zh_tw', 'de': 'de_de', 'fr': 'fr_fr', 'es': 'es_es', 'it': 'it_it', 'pt-BR': 'pt_br', 'nl': 'nl_nl', 'ru': 'ru_ru', 'pl': 'pl_pl', 'sv': 'sv_se', 'tr': 'tr_tr', 'ar': 'ar_sa', 'hi': 'hi_in', 'vi': 'vi_vn', 'th': 'th_th', 'id': 'id_id'}
CAP = 't1 t2 t3 c1 c3 c4 d1 d3 d5 e1 e2 e3 f1 f2 f3 g1 g3 g4 z1 z2 k1 k2 k3 k4 k5 k6'.split()
CARE = 'a1 a2 a3 e1 f1 f2 f3 g1 g2 h1 i1 j1 k1'.split()
# 언어: (가족 폰, 내 폰, 별칭, 지금, 자막(CAP 순), 자막(CARE 순), 단계 꼴, 시각, 이메일에 쓸 이름 둘)
T = {
'en': ('Loved one’s phone', 'My phone', 'Mom', 'now',
  ['How to use', 'Anbu', 'Install it on both phones to start', 'In Settings on your loved one’s phone', 'With this code', 'you connect', 'On your own phone', 'Enter the code and a name', 'You’re connected!', 'Once a day, a wellness check', 'arrives by itself', 'Your loved one doesn’t have to tap anything', 'If no wellness check comes,', 'we let you know', 'Call them, then tap', 'In an emergency', 'With their location,', 'you’re alerted right away', 'In your app store', 'search “Anbu”', 'Sharing steps?', 'Your loved one decides', 'Off at first', 'Only activity level shows', 'Turn it on', 'and you see the steps too'],
  ['Even living alone,', 'I look after myself', '“Wellness Check for Me”', 'Still no answer?', 'No news by the day you chose?', 'What you wrote goes', 'to the people you chose', 'How to start', 'Just 4 steps', 'After how many days?', 'Who should we contact?', 'What should we tell them?', 'Check and start!'], 'Step {n}', '9:00 AM', ('alex', 'emma')),
'ja': ('家族のスマホ', '自分のスマホ', '母', '今',
  ['Anbuアプリの', '使い方', '家族と自分のスマホに入れて、スタート！', '家族のスマホの設定で', 'このコードで', 'つながります', '自分のスマホのホームで', 'コードと名前を入力', 'つながりました！', 'あとは1日1回', '自動で届きます', '家族は何も押さなくて大丈夫', '安否確認が届かないと', 'お知らせします', '電話で確かめたら', 'いざというときは', '現在地と一緒に', 'すぐ通知が届きます', 'ストアで', '「Anbu」<br>を検索', '歩数を見せるかは', '家族が決めます', '最初は非公開', '活動量だけ見えます', 'スイッチを入れると', '歩数も見えます'],
  ['一人暮らしでも', '自分の安否は自分で見守る', '自分のための安否確認サービス', 'それでも返事がなければ', '決めた日まで連絡がなければ', '自分が書いた文章を', '選んだ方に届けます', '始め方', '4ステップで完了', '何日後に連絡しますか？', '誰に連絡しますか？', '何と伝えますか？', '確認してスタート！'], 'ステップ{n}', '午前9:00', ('taro', 'hanako')),
'zh-CN': ('家人的手机', '我的手机', '妈妈', '现在',
  ['Anbu 应用', '这样使用', '在家人和自己的手机上安装即可开始', '在家人手机的设置里', '用这个安全码', '建立连接', '在我的手机主页', '输入安全码和称呼', '连接好了！', '之后每天一次', '自动报平安', '家人什么都不用按', '没有收到平安信息时', '会通知您', '打电话确认后', '紧急时', '连同当前位置', '马上收到通知', '在应用商店', '搜索<br>“Anbu”', '步数是否公开', '由家人决定', '一开始不公开', '只显示活动量', '打开开关后', '还能看到步数'],
  ['即使独自生活', '自己的平安自己守护', '“为自己报平安”服务', '如果还是没有回应', '到您设定的日子仍无消息', '就把您写的留言', '发给您选择的人', '开始方法', '只需 4 步', '几天后联系？', '联系谁？', '想说些什么？', '确认后开始！'], '第 {n} 步', '上午9:00', ('xiaoming', 'xiaoli')),
'zh-TW': ('家人的手機', '我的手機', '媽媽', '現在',
  ['Anbu App', '這樣使用', '在家人和自己的手機上安裝就能開始', '在家人手機的設定裡', '用這組安全碼', '建立連結', '在我的手機首頁', '輸入安全碼和稱呼', '連結好了！', '之後每天一次', '自動報平安', '家人什麼都不用按', '沒有收到平安訊息時', '會通知您', '打電話確認後', '緊急時', '連同目前位置', '馬上收到通知', '在 App 商店', '搜尋<br>「Anbu」', '步數要不要公開', '由家人決定', '一開始不公開', '只顯示活動量', '打開開關後', '還能看到步數'],
  ['即使一個人生活', '自己的平安自己守護', '「為自己報平安」服務', '如果還是沒有回應', '到您設定的日子仍無消息', '就把您寫的留言', '傳給您選擇的人', '開始方法', '只要 4 步', '幾天後聯絡？', '要聯絡誰？', '想說些什麼？', '確認後開始！'], '第 {n} 步', '上午9:00', ('xiaoming', 'xiaomei')),
'de': ('Handy der Angehörigen', 'Mein Handy', 'Mama', 'jetzt',
  ['So funktioniert', 'Anbu', 'Auf beiden Handys installieren und los', 'Einstellungen auf dem Handy der Angehörigen', 'Mit diesem Code', 'sind Sie verbunden', 'Auf Ihrem Handy', 'Code und Namen eingeben', 'Verbunden!', 'Ab jetzt einmal am Tag', 'ganz von selbst', 'Angehörige müssen nichts antippen', 'Kein Lebenszeichen über Anbu?', 'Wir sagen Bescheid', 'Anrufen und dann', 'Wenn es dringend ist', 'Samt Standort', 'erfahren Sie es sofort', 'Im App-Store', 'nach „Anbu“ suchen', 'Schritte zeigen?', 'Das bestimmen die Angehörigen', 'Anfangs ausgeblendet', 'Nur das Aktivitätsniveau', 'Schalter an,', 'und Sie sehen die Schritte'],
  ['Auch wenn ich allein lebe,', 'achte ich auf mich', 'Der Dienst „Mein Lebenszeichen“', 'Weiterhin keine Antwort?', 'Bis zum gewählten Tag keine Nachricht?', 'Dann geht Ihr Text', 'an die Personen Ihrer Wahl', 'So starten Sie', 'Nur 4 Schritte', 'Nach wie vielen Tagen?', 'Wen kontaktieren wir?', 'Was sollen wir ausrichten?', 'Prüfen und starten!'], 'Schritt {n}', '9:00 Uhr', ('max', 'anna')),
'fr': ('Téléphone du proche', 'Mon téléphone', 'Maman', 'maintenant',
  ['Utiliser Anbu,', 'c’est simple', 'Installez l’app sur les deux téléphones', 'Réglages du téléphone du proche', 'Avec ce code,', 'vous êtes reliés', 'Sur votre téléphone', 'Entrez le code et un nom', 'C’est connecté !', 'Ensuite, une fois par jour,', 'tout est automatique', 'Votre proche n’a rien à toucher', 'Sans nouvelles,', 'nous vous prévenons', 'Appelez, puis touchez', 'En cas d’urgence', 'Avec la position,', 'l’alerte vous parvient aussitôt', 'Dans votre store,', 'cherchez « Anbu »', 'Afficher les pas ?', 'Votre proche décide', 'Masqués au départ', 'Seul le niveau d’activité', 'Une fois activé,', 'vous voyez aussi les pas'],
  ['Même en vivant seul,', 'je veille sur moi', 'Le service « Prendre de mes nouvelles »', 'Toujours pas de réponse ?', 'Sans nouvelles au jour choisi,', 'votre message part', 'aux personnes choisies', 'Comment commencer', '4 étapes suffisent', 'Après combien de jours ?', 'Qui prévenir ?', 'Que leur dire ?', 'Vérifiez et démarrez !'], 'Étape {n}', '9:00', ('alex', 'marie')),
'es': ('Teléfono de mi familiar', 'Mi teléfono', 'Mamá', 'ahora',
  ['Así se usa', 'Anbu', 'Instale la app en los dos teléfonos y listo', 'En los ajustes del teléfono de su familiar', 'Con este código', 'quedan conectados', 'En su teléfono', 'Escriba el código y un nombre', '¡Conectados!', 'Desde ahora, una vez al día', 'el aviso llega solo', 'Su familiar no tiene que tocar nada', 'Si no llega el aviso,', 'se lo decimos', 'Llame y luego toque', 'Si es urgente', 'Con la ubicación actual,', 'recibe la alerta al momento', 'En su tienda de apps', 'busque «Anbu»', '¿Mostrar los pasos?', 'Lo decide su familiar', 'Al principio, ocultos', 'Solo el nivel de actividad', 'Si lo activa,', 'también ve los pasos'],
  ['Aunque viva solo,', 'yo cuido de mí', 'Servicio «Comprobar que estoy bien»', '¿Sigue sin respuesta?', 'Si no hay noticias el día elegido,', 'lo que usted escribió', 'llega a quien eligió', 'Cómo empezar', 'Solo 4 pasos', '¿Después de cuántos días?', '¿A quién avisamos?', '¿Qué les decimos?', '¡Revise y empiece!'], 'Paso {n}', '9:00', ('alex', 'ana')),
'it': ('Telefono del familiare', 'Il mio telefono', 'Mamma', 'adesso',
  ['Come si usa', 'Anbu', 'Installi l’app su entrambi i telefoni', 'Impostazioni del telefono del familiare', 'Con questo codice', 'siete collegati', 'Sul Suo telefono', 'Inserisca codice e nome', 'Collegati!', 'Poi, una volta al giorno,', 'arriva da solo', 'Il Suo familiare non deve toccare nulla', 'Se il check-in non arriva,', 'La avvisiamo', 'Chiami e poi tocchi', 'In caso di urgenza', 'Con la posizione attuale,', 'l’avviso arriva subito', 'Nel Suo store', 'cerchi «Anbu»', 'Mostrare i passi?', 'Decide il familiare', 'All’inizio nascosti', 'Solo il livello di attività', 'Se si attiva,', 'vede anche i passi'],
  ['Anche vivendo da soli,', 'penso io a me', 'Il servizio «Check-in per me»', 'Ancora nessuna risposta?', 'Nessuna notizia entro il giorno scelto?', 'Il Suo messaggio', 'va alle persone scelte', 'Come iniziare', 'Bastano 4 passaggi', 'Dopo quanti giorni?', 'Chi avvisiamo?', 'Che cosa diciamo?', 'Controlli e inizi!'], 'Passaggio {n}', '9:00', ('alex', 'anna')),
'pt-BR': ('Celular do familiar', 'Meu celular', 'Mãe', 'agora',
  ['Como usar', 'o Anbu', 'Instale nos dois celulares e pronto', 'Nos ajustes do celular do familiar', 'Com este código', 'vocês se conectam', 'No seu celular', 'Digite o código e um nome', 'Conectado!', 'Depois, uma vez por dia,', 'chega sozinho', 'Seu familiar não precisa tocar em nada', 'Se o check-in não chegar,', 'avisamos você', 'Ligue e depois toque em', 'Em caso de urgência', 'Com a localização atual,', 'o alerta chega na hora', 'Na loja de apps', 'procure “Anbu”', 'Mostrar os passos?', 'Seu familiar decide', 'No início, ocultos', 'Só o nível de atividade', 'Ao ativar,', 'você vê os passos também'],
  ['Mesmo morando só,', 'eu cuido de mim', 'Serviço “Check-in para mim”', 'Ainda sem resposta?', 'Sem notícias até o dia escolhido?', 'O recado que você escreveu', 'vai para quem você escolheu', 'Como começar', 'São só 4 etapas', 'Depois de quantos dias?', 'Quem devemos avisar?', 'O que devemos dizer?', 'Confira e comece!'], 'Etapa {n}', '9:00', ('alex', 'ana')),
'nl': ('Telefoon van mijn naaste', 'Mijn telefoon', 'Mama', 'nu',
  ['Zo gebruikt u', 'Anbu', 'Installeer de app op beide telefoons', 'Instellingen op de telefoon van uw naaste', 'Met deze code', 'bent u verbonden', 'Op uw eigen telefoon', 'Vul de code en een naam in', 'Verbonden!', 'Daarna één keer per dag', 'gaat het vanzelf', 'Uw naaste hoeft nergens op te tikken', 'Komt er geen check-in?', 'Dan laten we het weten', 'Bel even en tik op', 'Als het dringend is', 'Met de huidige locatie', 'krijgt u meteen een melding', 'Zoek in de appstore', 'naar “Anbu”', 'Stappen laten zien?', 'Uw naaste beslist', 'Eerst verborgen', 'Alleen het activiteitsniveau', 'Zet de schakelaar aan', 'en u ziet ook de stappen'],
  ['Ook als ik alleen woon,', 'let ik op mezelf', 'De dienst ‘Check-in voor mij’', 'Nog steeds geen antwoord?', 'Niets gehoord op de gekozen dag?', 'Dan gaat uw bericht', 'naar de gekozen personen', 'Zo begint u', 'In 4 stappen klaar', 'Na hoeveel dagen?', 'Wie benaderen we?', 'Wat zullen we zeggen?', 'Controleren en starten!'], 'Stap {n}', '9:00', ('alex', 'anna')),
'ru': ('Телефон близкого', 'Мой телефон', 'Мама', 'сейчас',
  ['Как пользоваться', 'Anbu', 'Установите на оба телефона — и готово', 'В настройках телефона близкого', 'По этому коду', 'вы подключаетесь', 'На своём телефоне', 'Введите код и имя', 'Подключено!', 'Дальше раз в день', 'отметка приходит сама', 'Близкому ничего не нужно нажимать', 'Если отметки нет,', 'мы сообщим вам', 'Позвоните и нажмите', 'Если нужна помощь', 'Вместе с местоположением', 'сразу приходит уведомление', 'В магазине приложений', 'найдите «Anbu»', 'Показывать шаги?', 'Решает ваш близкий', 'Сначала скрыты', 'Виден только уровень активности', 'Если включить,', 'видны и шаги'],
  ['Даже живя в одиночку,', 'я забочусь о себе', 'Сервис «Отметка „Я в порядке“»', 'Ответа всё ещё нет?', 'Нет вестей до выбранного дня?', 'Ваш текст получат', 'те, кого вы выбрали', 'Как начать', 'Всего 4 шага', 'Через сколько дней?', 'С кем связаться?', 'Что им передать?', 'Проверьте и начните!'], 'Шаг {n}', '9:00', ('sasha', 'anna')),
'pl': ('Telefon bliskiej osoby', 'Mój telefon', 'Mama', 'teraz',
  ['Jak korzystać', 'z Anbu', 'Zainstaluj na obu telefonach i gotowe', 'W ustawieniach telefonu bliskiej osoby', 'Ten kod', 'Was połączy', 'Na swoim telefonie', 'Wpisz kod i nazwę', 'Połączono!', 'Odtąd raz dziennie', 'znak życia przychodzi sam', 'Bliska osoba nie musi nic naciskać', 'Brak znaku życia w aplikacji Anbu?', 'Damy Ci znać', 'Zadzwoń, a potem', 'W pilnej sytuacji', 'Razem z lokalizacją', 'od razu dostajesz alert', 'W sklepie z aplikacjami', 'wyszukaj „Anbu”', 'Pokazywać kroki?', 'Decyduje bliska osoba', 'Na początku ukryte', 'Widać tylko aktywność', 'Po włączeniu', 'widać też kroki'],
  ['Nawet mieszkając samotnie,', 'dbam o siebie', 'Usługa „Sprawdzanie, co u mnie”', 'Nadal brak odpowiedzi?', 'Brak wieści do wybranego dnia?', 'Twoja wiadomość', 'trafi do wybranych osób', 'Jak zacząć', 'Tylko 4 kroki', 'Po ilu dniach?', 'Kogo powiadomić?', 'Co przekazać?', 'Sprawdź i zacznij!'], 'Krok {n}', '9:00', ('alex', 'anna')),
'sv': ('Närståendes mobil', 'Min mobil', 'Mamma', 'nu',
  ['Så använder du', 'Anbu', 'Installera på båda mobilerna, sen är det klart', 'I inställningarna på din närståendes mobil', 'Med den här koden', 'kopplas ni ihop', 'På din egen mobil', 'Skriv in kod och namn', 'Ihopkopplade!', 'Sedan en gång om dagen', 'kommer incheckningen av sig själv', 'Din närstående behöver inte trycka på något', 'Kommer ingen incheckning', 'säger vi till', 'Ring först, tryck sedan på', 'När det är bråttom', 'Med aktuell plats', 'får du en avisering direkt', 'I appbutiken', 'sök efter ”Anbu”', 'Visa stegen?', 'Din närstående bestämmer', 'Dolda från början', 'Bara aktivitetsnivån syns', 'Slå på reglaget', 'så syns stegen också'],
  ['Även när jag bor ensam', 'tar jag hand om mig', 'Tjänsten ”Trygghetskoll för mig”', 'Fortfarande inget svar?', 'Inget livstecken till dagen du valt?', 'Då går din text', 'till personerna du valt', 'Så kommer du i gång', 'Bara 4 steg', 'Efter hur många dagar?', 'Vem ska vi kontakta?', 'Vad ska vi säga?', 'Kontrollera och starta!'], 'Steg {n}', '9:00', ('alex', 'anna')),
'tr': ('Yakınımın telefonu', 'Benim telefonum', 'Anne', 'şimdi',
  ['Anbu', 'böyle kullanılır', 'İki telefona da yükleyin, hepsi bu', 'Yakınınızın telefonunda Ayarlar', 'Bu kodla', 'bağlanırsınız', 'Kendi telefonunuzda', 'Kodu ve adı girin', 'Bağlandınız!', 'Artık günde bir kez', 'haber kendiliğinden gelir', 'Yakınınızın hiçbir şeye dokunması gerekmez', 'Haber gelmezse', 'size bildiririz', 'Arayın, sonra dokunun', 'Acil durumda', 'Konumuyla birlikte', 'hemen bildirim gelir', 'Uygulama mağazasında', '“Anbu” aratın', 'Adımlar görünsün mü?', 'Yakınınız karar verir', 'Başta gizlidir', 'Yalnızca etkinlik düzeyi', 'Açılınca', 'adımlar da görünür'],
  ['Yalnız yaşasam da', 'kendime ben bakarım', '“İyiyim haberi” hizmeti', 'Yine de yanıt yoksa', 'Seçtiğiniz güne kadar haber yoksa', 'yazdığınız mesajı', 'seçtiğiniz kişilere iletiriz', 'Nasıl başlanır?', 'Yalnızca 4 adım', 'Kaç gün sonra?', 'Kime haber verelim?', 'Ne diyelim?', 'Kontrol edin ve başlayın!'], '{n}. adım', '9:00', ('deniz', 'ayse')),
'ar': ('هاتف قريبك', 'هاتفي', 'أمي', 'الآن',
  ['طريقة استخدام', 'Anbu', 'ثبّت التطبيق على الهاتفين وابدأ', 'من إعدادات هاتف قريبك', 'بهذا الرمز', 'يتم الربط', 'على هاتفك أنت', 'أدخل الرمز والاسم', 'تم الربط!', 'بعدها مرة كل يوم', 'تصل تلقائيًا', 'لا يحتاج قريبك إلى الضغط على شيء', 'إذا لم تصل رسالة الاطمئنان', 'نُعلمك بذلك', 'اتصل به ثم اضغط', 'في حالة الطوارئ', 'مع الموقع الحالي', 'يصلك الإشعار فورًا', 'في متجر التطبيقات', 'ابحث عن ”Anbu“', 'إظهار الخطوات؟', 'القرار لقريبك', 'مخفية في البداية', 'يظهر مستوى النشاط فقط', 'عند التفعيل', 'تظهر الخطوات أيضًا'],
  ['حتى لو كنت أعيش وحدي', 'أطمئن على نفسي بنفسي', 'خدمة «الاطمئنان عليّ»', 'إذا لم يصل رد بعد', 'إذا انقطعت أخبارك حتى اليوم الذي حددته', 'نرسل ما كتبته', 'إلى من اخترتهم', 'كيف تبدأ؟', '4 خطوات فقط', 'بعد كم يوم؟', 'مع من نتواصل؟', 'ماذا نقول لهم؟', 'راجع وابدأ!'], 'الخطوة {n}', '9:00 صباحًا', ('sami', 'sara')),
'hi': ('प्रियजन का फ़ोन', 'मेरा फ़ोन', 'माँ', 'अभी',
  ['Anbu ऐप', 'ऐसे इस्तेमाल करें', 'दोनों फ़ोन में इंस्टॉल करें और शुरू करें', 'प्रियजन के फ़ोन की सेटिंग में', 'इस कोड से', 'जुड़ जाइए', 'अपने फ़ोन की होम स्क्रीन पर', 'कोड और नाम डालें', 'जुड़ गए!', 'अब दिन में एक बार', 'ख़बर अपने आप आएगी', 'प्रियजन को कुछ भी दबाना नहीं है', 'खैरियत की सूचना न आए', 'तो हम आपको बताएँगे', 'फ़ोन करके पूछें, फिर', 'ज़रूरत के समय', 'मौजूदा जगह के साथ', 'तुरंत सूचना मिलती है', 'ऐप स्टोर में', '“Anbu” खोजें', 'क़दम दिखाने हैं या नहीं', 'यह प्रियजन तय करते हैं', 'शुरू में छिपे रहते हैं', 'सिर्फ़ गतिविधि का स्तर दिखता है', 'स्विच चालू करने पर', 'क़दम भी दिखते हैं'],
  ['अकेले रहकर भी', 'अपना ख़याल ख़ुद रखें', '“मेरी खैरियत” सेवा', 'फिर भी जवाब न मिले', 'तय दिन तक कोई ख़बर न हो', 'तो आपका लिखा संदेश', 'आपके चुने लोगों को मिलेगा', 'शुरू कैसे करें', 'बस 4 चरण', 'कितने दिन बाद बताएँ?', 'किसे बताएँ?', 'क्या कहें?', 'जाँचें और शुरू करें!'], 'चरण {n}', 'सुबह 9:00', ('raju', 'neha')),
'vi': ('Điện thoại người thân', 'Điện thoại của tôi', 'Mẹ', 'bây giờ',
  ['Cách dùng', 'Anbu', 'Cài trên cả hai điện thoại là bắt đầu', 'Trong Cài đặt trên máy người thân', 'Dùng mã này', 'để kết nối', 'Trên điện thoại của bạn', 'Nhập mã và tên gọi', 'Đã kết nối!', 'Từ nay, mỗi ngày một lần', 'tin bình an tự đến', 'Người thân không cần bấm gì cả', 'Nếu không có tin bình an', 'chúng tôi báo cho bạn', 'Gọi hỏi thăm rồi bấm', 'Khi khẩn cấp', 'Kèm vị trí hiện tại', 'thông báo đến ngay', 'Trên kho ứng dụng', 'tìm “Anbu”', 'Hiện số bước hay không', 'do người thân quyết định', 'Ban đầu được ẩn', 'chỉ hiện mức hoạt động', 'Bật công tắc', 'là thấy cả số bước'],
  ['Dù sống một mình', 'tôi vẫn tự lo cho mình', 'Dịch vụ “Tự báo bình an”', 'Nếu vẫn chưa trả lời', 'Đến ngày đã chọn vẫn không có tin', 'lời nhắn bạn viết', 'sẽ đến người bạn chọn', 'Cách bắt đầu', 'Chỉ 4 bước', 'Sau mấy ngày thì liên hệ?', 'Liên hệ với ai?', 'Nhắn điều gì?', 'Kiểm tra rồi bắt đầu!'], 'Bước {n}', '9:00 sáng', ('minh', 'lan')),
'th': ('โทรศัพท์คนในครอบครัว', 'โทรศัพท์ของฉัน', 'แม่', 'ตอนนี้',
  ['วิธีใช้แอป', 'Anbu', 'ติดตั้งในโทรศัพท์ทั้งสองเครื่องแล้วเริ่มได้เลย', 'ที่การตั้งค่าในโทรศัพท์คนในครอบครัว', 'ใช้รหัสนี้', 'เชื่อมต่อกัน', 'ที่หน้าหลักในโทรศัพท์ของคุณ', 'ใส่รหัสและชื่อเรียก', 'เชื่อมต่อแล้ว!', 'จากนี้วันละครั้ง', 'แจ้งมาเองอัตโนมัติ', 'คนในครอบครัวไม่ต้องกดอะไรเลย', 'ถ้าไม่มีการแจ้งว่าสบายดี', 'เราจะบอกคุณ', 'โทรถามแล้วกด', 'เมื่อมีเหตุฉุกเฉิน', 'พร้อมตำแหน่งปัจจุบัน', 'แจ้งเตือนทันที', 'เปิดสโตร์แล้ว', 'ค้นหา “Anbu”', 'จะแสดงจำนวนก้าวไหม', 'คนในครอบครัวเป็นคนเลือก', 'ตอนแรกซ่อนไว้', 'เห็นแค่ระดับการเคลื่อนไหว', 'เมื่อเปิดสวิตช์', 'ก็เห็นจำนวนก้าวด้วย'],
  ['ถึงอยู่คนเดียว', 'ก็ดูแลตัวเองได้', 'บริการ “เช็กว่าฉันสบายดี”', 'ถ้ายังไม่มีคำตอบ', 'ถ้าไม่มีข่าวจนถึงวันที่กำหนด', 'ข้อความที่คุณเขียน', 'จะส่งถึงคนที่คุณเลือก', 'วิธีเริ่มใช้', 'แค่ 4 ขั้นตอน', 'ให้ติดต่อหลังจากกี่วัน?', 'ให้ติดต่อใคร?', 'อยากบอกอะไร?', 'ตรวจสอบแล้วเริ่มเลย!'], 'ขั้นตอนที่ {n}', '9:00 น.', ('somchai', 'mali')),
'id': ('Ponsel orang tersayang', 'Ponsel saya', 'Ibu', 'sekarang',
  ['Cara memakai', 'Anbu', 'Pasang di kedua ponsel, lalu mulai', 'Di pengaturan ponsel orang tersayang', 'Dengan kode ini', 'Anda terhubung', 'Di ponsel Anda sendiri', 'Masukkan kode dan nama', 'Terhubung!', 'Lalu sekali sehari', 'kabar datang sendiri', 'Orang tersayang tidak perlu menekan apa pun', 'Jika kabar tidak datang', 'kami beri tahu Anda', 'Telepon, lalu tekan', 'Saat darurat', 'Beserta lokasi saat ini', 'pemberitahuan langsung tiba', 'Di toko aplikasi', 'cari “Anbu”', 'Langkah ditampilkan?', 'Orang tersayang yang memutuskan', 'Awalnya disembunyikan', 'Hanya tingkat aktivitas', 'Jika diaktifkan', 'langkah juga terlihat'],
  ['Walau tinggal sendiri', 'saya menjaga diri', 'Layanan “Cek kabar saya”', 'Jika masih belum dijawab', 'Tanpa kabar sampai hari pilihan Anda', 'pesan yang Anda tulis', 'dikirim ke orang pilihan Anda', 'Cara memulai', 'Cukup 4 langkah', 'Setelah berapa hari?', 'Siapa yang dihubungi?', 'Apa pesannya?', 'Periksa dan mulai!'], 'Langkah {n}', '9.00 pagi', ('budi', 'sari')),
}
# 앱 문구를 그대로 쓰면 길거나 두 줄이 한 문장으로 이어지지 않는 자막(한국어 자막처럼 짧게)
X = {
'en': {'b1': 'When you go about your day,', 'b2': 'no alerts are sent', 'c1': 'After a day with no news,', 'c2': 'we ask on your phone every day', 'd2': 'the day count starts over', 'e1': 'If there’s still no answer,', 'e2': 'we check by email with you first'},
'ja': {'b1': 'いつもどおりに<br>過ごしていれば', 'c1': '1日のあいだ<br>連絡がなければ', 'd1': '[大丈夫です]<br>を押すと'},
'zh-CN': {'b1': '像平时一样生活', 'c1': '一整天没有消息时', 'd1': '点一下[我没事]', 'l1': '从今天起<br>守护您的平安'},
'zh-TW': {'b1': '像平常一樣生活', 'c1': '一整天沒有消息時', 'd1': '點一下[我沒事]', 'l1': '從今天起<br>守護您的平安'},
'de': {'b1': 'Wenn alles ist wie immer,', 'c1': 'Nach einem Tag ohne Nachricht', 'c2': 'fragen wir täglich auf Ihrem Handy', 'e1': 'Antworten Sie weiterhin nicht,'},
'fr': {'b1': 'Si tout est comme d’habitude,', 'c1': 'Après un jour sans nouvelles,', 'c2': 'votre téléphone vous demande si ça va', 'e1': 'Si vous ne répondez toujours pas,'},
'es': {'b1': 'Si lleva su vida de siempre,', 'c1': 'Tras un día sin noticias,', 'e1': 'Si sigue sin responder,'},
'it': {'b1': 'Se tutto è come sempre,', 'c1': 'Dopo un giorno senza notizie,', 'e1': 'Se ancora non risponde,'},
'pt-BR': {'b1': 'Se você segue sua rotina,', 'c1': 'Após um dia sem notícias,', 'e1': 'Se continuar sem resposta,'},
'nl': {'b1': 'Als alles is zoals altijd,', 'c1': 'Na een dag stilte', 'e1': 'Als u niet antwoordt,'},
'ru': {'b1': 'Если всё как обычно,', 'c1': 'Если сутки нет вестей,', 'c2': 'каждый день спрашиваем на телефоне', 'e1': 'Если вы не ответите,'},
'pl': {'b1': 'Gdy wszystko jest jak zwykle,', 'c1': 'Po dniu bez wieści', 'e1': 'Jeśli nadal nie odpowiadasz,'},
'sv': {'b1': 'När allt är som vanligt', 'c1': 'Efter ett dygn utan livstecken', 'e1': 'Om du inte svarar'},
'tr': {'b1': 'Her zamanki gibi yaşarken', 'c1': 'Bir gün haber gelmezse'},
'ar': {'b1': 'إذا مضى يومك كالمعتاد', 'c1': 'بعد يوم بلا أخبار'},
'hi': {'b1': 'रोज़ की तरह रहने पर', 'c1': 'एक दिन ख़बर न मिले'},
'vi': {'b1': 'Khi bạn sinh hoạt như mọi ngày', 'c1': 'Sau một ngày không có tin'},
'th': {'b1': 'ถ้าใช้ชีวิตตามปกติ', 'c1': 'ถ้าไม่มีข่าวครบหนึ่งวัน'},
'id': {'b1': 'Jika beraktivitas seperti biasa', 'c1': 'Setelah sehari tanpa kabar'},
}
def rd(f):
    t = open(f'{APP}/lib/app/core/translations/{f}.dart', encoding='utf-8').read(); d = {}
    lit = r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\""
    for m in re.finditer(r"'([a-z0-9_]+)':\s*((?:" + lit + r"|\s)+),", t):
        d[m.group(1)] = ''.join(x[1:-1] for x in re.findall(lit, m.group(2))).replace("\\'", "'").replace('\\"', '"').replace('\\u00a0', '\u00a0').replace('\\n', '\n').replace('\\$', '$')
    return d
spec = importlib.util.spec_from_file_location('srv', PRJ + '/anbucheck-server/i18n/messages.py'); srv = importlib.util.module_from_spec(spec); spec.loader.exec_module(srv)
sys.path.insert(0, PRJ + '/anbucheck-server')
def main(l):
    A = rd(LOC[l]); loc = LOC[l]; SL = loc[:2] + '_' + loc[3:].upper(); S = srv.MESSAGES[SL]
    fam, mine, alias, now, cap, care, step, time, mails = T[l]; assert len(cap) == len(CAP) and len(care) == len(CARE), l
    st = lambda s: re.sub(r'\*', '', A[s]).replace('\n', ' '); C = dict(zip(CAP, cap)); K = dict(zip(CARE, care)); b = lambda k: '[' + A[k].replace('\n', ' ') + ']'
    C |= {'c2': b('gs_enable_button'), 'd2': b('add_subject_button'), 'd4': b('add_subject_connect'), 'f4': b('guardian_confirm_safety'), 'g2': b('subject_home_emergency_button')}
    K |= {'b1': st('self_care_show_usual'), 'b2': st('self_care_show_usual_result'), 'c1': st('self_care_show_silent'), 'c2': st('self_care_show_silent_result'), 'd1': st('self_care_show_ok'), 'd2': st('self_care_show_ok_result'), 'e2': st('self_care_show_email_result'), 'l1': st('self_care_done_headline')}
    for i, k in enumerate('hijk', 1): K[k + '0'] = step.replace('{n}', str(i))
    K.update(X.get(l, {}))
    if l == 'ja': K['b2'] = '何も<br>通知されません'   # 단어 중간(通知さ/れません)에서 줄이 끊기지 않게
    msg = re.sub(r'^[^:：）]*[:：）]\s*', '', A['self_care_message_hint'].replace('\n', ' '))
    parts = re.findall(r'.*?[.。؟?!।](?:\s|$)|.+$', msg) if l != 'th' else [msg[:msg.index('กุญแจ')], '']; msg = ''.join(parts[:-1]).strip()
    if l in ('ja', 'zh-CN', 'zh-TW'): msg = '。'.join(A['self_care_message_hint'].split('。')[:-2]) + '。'; msg = re.sub(r'^[^:：）]*[:：）]\s*', '', msg)
    nick = re.sub(r'^[^:：）]*[:：）]\s*', '', A['self_care_nickname_hint'])
    P = lambda t, body: [S[t], alias + ' · ' + body]
    out = {'app': A['app_name'], 'now': now, 'alias': alias, 'push': {
        'ok': P('push_auto_report_title', srv.activity_body(SL, 'active')),
        'caution': P('push_caution_title', S['push_caution_missing_body']), 'warning': P('push_warning_title', S['push_warning_body']),
        'urgent': P('push_urgent_title', S['push_urgent_body'].replace('{days}', '3')), 'sos': P('push_emergency_title', S['push_emergency_body'])},
        'who': {'family': fam, 'mine': mine}, 'cap': C,
        'care': {'app': A['app_name'], **{k: st('self_care_show_' + v) for k, v in dict(ask1='ask_1', ask2='ask_2', ask3='ask_3', family='family', friend='friend', neighbor='neighbor', used='phone_used', steps='steps', todayOk='today_ok', noPhone='no_phone', noSteps='no_steps', noNews='no_news', confirmed='confirmed', ok='ok_button', mailAsk='ask_mail', myNote='my_note').items()},
                 'myMail': A['self_care_my_email'], 'time': time, 'days': [day(l, A, n) for n in range(1, 6)], 'message': msg, 'cap': K}}
    for k in ('ok', 'caution', 'warning', 'urgent', 'sos'): assert '{' not in out['push'][k][1] and '@' not in out['push'][k][1], (l, out['push'][k])
    json.dump(out, open(f'{HERE}/lang/{l}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump({'family_code': 'EF4-PVGJ', 'alias': alias, 'nickname': nick, 'my_email': mails[0] + '@example.com', 'contact_email': mails[1] + '@example.com', 'message': msg, 'mail_subject': '', 'mail_body': ''}, open(f'{APP}/.ref/guide-shots/sample.{l}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return l, msg, nick, out['care']['days'], out['push']['ok'][1], K['a3']
def day(l, A, n):
    if l == 'ar': return ['', 'يوم', 'يومان'][n] if n < 3 else f'{n} أيام'
    if n == 1 and A.get('self_care_days_one'): return A['self_care_days_one'].replace('@days', '1').strip()
    return A['self_care_days'].replace('@days', str(n))
if __name__ == '__main__':
    for l in sys.argv[1:] or list(T): print(*main(l), sep=' | ')
