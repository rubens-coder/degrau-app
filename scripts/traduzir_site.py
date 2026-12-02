"""Gera as versões em inglês, francês e alemão do site (site/en, site/fr, site/de)
a partir de site/index.html e site/lista.html. Rode sempre que mudar o texto em português.
Uso: python3 scripts/traduzir_site.py

ATENÇÃO (01/12/2026): esta lista está atrás das páginas traduzidas, que receberam ajustes à mão e ganharam
espanhol e italiano. Rodar o script hoje desfaz essas traduções. Antes de rodar, atualize a lista T e os idiomas,
e confira com `node scripts/checar_idiomas.mjs` e `git diff`."""
import os, re

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
LANGS = {"en": ("en", "en_US"), "fr": ("fr", "fr_FR"), "de": ("de", "de_DE")}

# (português, inglês, francês, alemão) — textos visíveis do index.html
T = [
("DEGRAU · Treino online que sobe com você", "DEGRAU · Online training that steps up with you", "DEGRAU · L'entraînement en ligne qui monte avec vous", "DEGRAU · Online-Training, das mit dir aufsteigt"),
("Treino online por assinatura, onde você estiver: em casa, na academia, no hotel ou no parque. Planilha do seu nível que muda a cada 4 semanas. Abertura em 12/12, às 9h.",
 "Online training by subscription, wherever you are: at home, at the gym, in a hotel or in the park. A plan for your level that changes every 4 weeks. Opening on 12 December, 9 a.m. (Brasília).",
 "Entraînement en ligne par abonnement, où que vous soyez : à la maison, à la salle, à l'hôtel ou au parc. Un programme à votre niveau qui change toutes les 4 semaines. Ouverture le 12 décembre à 9 h (heure de Brasília).",
 "Online-Training im Abo, wo immer du bist: zu Hause, im Fitnessstudio, im Hotel oder im Park. Ein Plan für dein Level, der sich alle 4 Wochen ändert. Start am 12. Dezember um 9 Uhr (Brasília-Zeit)."),
("DEGRAU · Treino que sobe com você.", "DEGRAU · Training that steps up with you.", "DEGRAU · L'entraînement qui monte avec vous.", "DEGRAU · Training, das mit dir aufsteigt."),
("Treino online que sobe com você. Abertura em 12/12, às 9h.", "Online training that steps up with you. Opening on 12 December.", "L'entraînement en ligne qui monte avec vous. Ouverture le 12 décembre.", "Online-Training, das mit dir aufsteigt. Start am 12. Dezember."),
("Entrar na lista", "Join the list", "Rejoindre la liste", "Auf die Liste"),
("Abertura · sábado, 12/12, às 9h", "Opening · Saturday, 12 December, 9 a.m.", "Ouverture · samedi 12 décembre, 9 h", "Start · Samstag, 12. Dezember, 9 Uhr"),
("Treino que", "Training that", "L'entraînement qui", "Training, das"),
("sobe", "steps up", "monte", "aufsteigt"),
("com você.", "with you.", "avec vous.", "mit dir."),
("Treino online por assinatura, onde você estiver: em casa, na academia, no hotel ou no parque. Você começa no seu nível e, a cada 4 semanas, sobe um degrau.",
 "Online training by subscription, wherever you are: at home, at the gym, in a hotel or in the park. You start at your level and, every 4 weeks, you climb one step.",
 "Entraînement en ligne par abonnement, où que vous soyez : à la maison, à la salle, à l'hôtel ou au parc. Vous commencez à votre niveau et, toutes les 4 semaines, vous montez d'une marche.",
 "Online-Training im Abo, wo immer du bist: zu Hause, im Studio, im Hotel oder im Park. Du startest auf deinem Level und steigst alle 4 Wochen eine Stufe höher."),
("Treino que sobe com você.", "Training that steps up with you.", "L'entraînement qui monte avec vous.", "Training, das mit dir aufsteigt."),
("Um por vez.", "One step at a time.", "Une marche à la fois.", "Stufe für Stufe."),
("Quero entrar na lista de fundadores →", "Join the founders list →", "Rejoindre la liste des fondateurs →", "Auf die Gründerliste →"),
("Como funciona", "How it works", "Comment ça marche", "So funktioniert's"),
("20 a 45 min", "20 to 45 min", "20 à 45 min", "20 bis 45 Min."),
("por treino", "per workout", "par séance", "pro Training"),
("Onde você estiver", "Wherever you are", "Où que vous soyez", "Wo immer du bist"),
("casa, academia, hotel", "home, gym, hotel", "maison, salle, hôtel", "Zuhause, Studio, Hotel"),
("Planilha nova", "New plan", "Nouveau programme", "Neuer Plan"),
("a cada 4 semanas", "every 4 weeks", "toutes les 4 semaines", "alle 4 Wochen"),
("responsável técnico", "technical lead", "responsable technique", "fachlich verantwortlich"),
("Por que a DEGRAU", "Why DEGRAU", "Pourquoi DEGRAU", "Warum DEGRAU"),
("Você não desiste por", "You don't quit because of", "Vous n'abandonnez pas par", "Du gibst nicht auf aus"),
("preguiça.", "laziness.", "paresse.", "Faulheit."),
("Desiste porque começa forte demais, sem plano, e mede tudo pela balança. A DEGRAU foi feita para quem já começou e parou várias vezes.",
 "You quit because you start too hard, with no plan, and measure everything on the scale. DEGRAU is for people who have started and stopped many times.",
 "Vous abandonnez parce que vous commencez trop fort, sans plan, et que vous mesurez tout sur la balance. DEGRAU est faite pour ceux qui ont déjà commencé et arrêté plusieurs fois.",
 "Du gibst auf, weil du zu hart startest, ohne Plan, und alles an der Waage misst. DEGRAU ist für alle, die schon oft angefangen und wieder aufgehört haben."),
("No seu nível", "At your level", "À votre niveau", "Auf deinem Level"),
("Nada de treino de atleta para quem está começando. Você aprende o movimento antes de aumentar a carga.",
 "No athlete workouts for beginners. You learn the movement before adding load.",
 "Pas d'entraînement d'athlète pour les débutants. Vous apprenez le mouvement avant d'augmenter la charge.",
 "Kein Athletentraining für Anfänger. Du lernst die Bewegung, bevor die Last steigt."),
("Em casa, na academia, no hotel ou no parque. Viajou? Troca para o treino do dia sem equipamento, no mesmo degrau. De 20 a 45 minutos.",
 "At home, at the gym, in a hotel or in the park. Travelling? Switch to today's no-equipment workout, on the same step. 20 to 45 minutes.",
 "À la maison, à la salle, à l'hôtel ou au parc. En voyage ? Passez à la séance du jour sans matériel, sur la même marche. De 20 à 45 minutes.",
 "Zu Hause, im Studio, im Hotel oder im Park. Unterwegs? Wechsle zum heutigen Training ohne Geräte, auf derselben Stufe. 20 bis 45 Minuten."),
("Sempre evoluindo", "Always progressing", "Toujours en progrès", "Immer im Fortschritt"),
("A cada 4 semanas o treino muda, no ponto certo. É assim que o corpo continua respondendo.",
 "Every 4 weeks your workout changes, at just the right point. That's how your body keeps responding.",
 "Toutes les 4 semaines, l'entraînement change, au bon moment. C'est ainsi que le corps continue de répondre.",
 "Alle 4 Wochen ändert sich das Training, genau im richtigen Moment. So reagiert dein Körper weiter."),
("5 passos", "5 simple", "5 étapes", "5 einfache"),
("simples", "steps", "simples", "Schritte"),
("PASSO 1", "STEP 1", "ÉTAPE 1", "SCHRITT 1"), ("PASSO 2", "STEP 2", "ÉTAPE 2", "SCHRITT 2"), ("PASSO 3", "STEP 3", "ÉTAPE 3", "SCHRITT 3"),
("PASSO 4", "STEP 4", "ÉTAPE 4", "SCHRITT 4"), ("PASSO 5", "STEP 5", "ÉTAPE 5", "SCHRITT 5"),
("Teste de nível", "Level test", "Test de niveau", "Level-Test"),
("9 perguntas, 3 minutos: objetivo, experiência, onde treina, quanto tempo tem e como está sua saúde.",
 "9 questions, 3 minutes: goal, experience, where you train, how much time you have and your health.",
 "9 questions, 3 minutes : objectif, expérience, lieu d'entraînement, temps disponible et santé.",
 "9 Fragen, 3 Minuten: Ziel, Erfahrung, Trainingsort, verfügbare Zeit und Gesundheit."),
("O treino do seu degrau", "Your step's workout", "La séance de votre marche", "Das Training deiner Stufe"),
("Sua planilha chega montada para o seu nível e para o lugar onde você treina.",
 "Your plan is built for your level and for where you train.",
 "Votre programme est conçu pour votre niveau et pour l'endroit où vous vous entraînez.",
 "Dein Plan ist auf dein Level und deinen Trainingsort zugeschnitten."),
("Vídeo de cada exercício", "Video for every exercise", "Vidéo de chaque exercice", "Video zu jeder Übung"),
("De frente e de lado, com o erro mais comum e as versões mais fácil e mais difícil.",
 "Front and side views, the most common mistake, and easier and harder versions.",
 "De face et de profil, avec l'erreur la plus fréquente et les versions plus facile et plus difficile.",
 "Von vorne und von der Seite, mit dem häufigsten Fehler und leichteren und schwereren Varianten."),
("Check-in semanal", "Weekly check-in", "Bilan hebdomadaire", "Wöchentlicher Check-in"),
("1 minuto por semana: treinos feitos, carga, cintura, cansaço e dor. A gente acompanha a sua evolução.",
 "1 minute a week: workouts done, load, waist, tiredness and pain. We follow your progress.",
 "1 minute par semaine : séances faites, charge, tour de taille, fatigue et douleur. Nous suivons votre évolution.",
 "1 Minute pro Woche: absolvierte Trainings, Gewicht, Taille, Müdigkeit und Schmerzen. Wir begleiten deinen Fortschritt."),
("Planilha nova a cada 4 semanas", "A new plan every 4 weeks", "Un nouveau programme toutes les 4 semaines", "Alle 4 Wochen ein neuer Plan"),
("Mais desafiadora, no ponto certo para você. Sem estacionar e sem se machucar.",
 "More challenging, at the right point for you. No plateaus, no injuries.",
 "Plus exigeant, au bon niveau pour vous. Sans stagner et sans vous blesser.",
 "Anspruchsvoller, genau richtig für dich. Ohne Stillstand und ohne Verletzungen."),
("NO APP", "IN THE APP", "DANS L'APPLI", "IN DER APP"),
("Tudo no celular", "All on your phone", "Tout sur votre téléphone", "Alles auf dem Handy"),
("Treino do dia, cronômetro, registro de carga e o gráfico da sua evolução. Instala direto pela tela do celular.",
 "Today's workout, timer, load log and your progress chart. Install it straight from your phone's browser.",
 "Séance du jour, chronomètre, suivi des charges et graphique de votre évolution. S'installe directement depuis le navigateur du téléphone.",
 "Training des Tages, Timer, Gewichtsprotokoll und dein Fortschrittsdiagramm. Direkt über den Handy-Browser installierbar."),
("Os 5 degraus", "The 5 steps", "Les 5 marches", "Die 5 Stufen"),
("Você começa onde está.", "You start where you are.", "Vous commencez là où vous êtes.", "Du startest, wo du stehst."),
("E sobe quando estiver pronto.", "And climb when you're ready.", "Et vous montez quand vous êtes prêt.", "Und steigst auf, wenn du bereit bist."),
("Degrau 1", "Step 1", "Marche 1", "Stufe 1"), ("Degrau 2", "Step 2", "Marche 2", "Stufe 2"), ("Degrau 3", "Step 3", "Marche 3", "Stufe 3"),
("Degrau 4", "Step 4", "Marche 4", "Stufe 4"), ("Degrau 5", "Step 5", "Marche 5", "Stufe 5"),
("Base", "Base", "Base", "Basis"), ("Ritmo", "Rhythm", "Rythme", "Rhythmus"), ("Força", "Strength", "Force", "Kraft"),
("Topo", "Top", "Sommet", "Gipfel"),
("Do primeiro treino da vida até a periodização completa. Para subir, você completa os ciclos e passa num teste simples de força e constância.",
 "From your first ever workout to full periodization. To move up, you complete the cycles and pass a simple strength and consistency test.",
 "De votre toute première séance jusqu'à la périodisation complète. Pour monter, vous terminez les cycles et réussissez un test simple de force et de régularité.",
 "Vom allerersten Training bis zur vollständigen Periodisierung. Um aufzusteigen, schließt du die Zyklen ab und bestehst einen einfachen Kraft- und Konstanztest."),
("Cada degrau é um ciclo de 4 semanas", "Each step is a 4-week cycle", "Chaque marche est un cycle de 4 semaines", "Jede Stufe ist ein 4-Wochen-Zyklus"),
("Semana 1", "Week 1", "Semaine 1", "Woche 1"), ("Semana 2", "Week 2", "Semaine 2", "Woche 2"),
("Semana 3", "Week 3", "Semaine 3", "Woche 3"), ("Semana 4", "Week 4", "Semaine 4", "Woche 4"),
("Aprender", "Learn", "Apprendre", "Lernen"), ("Somar", "Build", "Progresser", "Aufbauen"),
("Desafiar", "Challenge", "Se dépasser", "Fordern"), ("Recuperar", "Recover", "Récupérer", "Erholen"),
("Carga leve, foco na técnica.", "Light load, focus on technique.", "Charge légère, priorité à la technique.", "Leichte Last, Fokus auf Technik."),
("Um pouco mais de volume.", "A bit more volume.", "Un peu plus de volume.", "Etwas mehr Volumen."),
("A semana mais forte do ciclo.", "The hardest week of the cycle.", "La semaine la plus intense du cycle.", "Die härteste Woche des Zyklus."),
("O corpo assimila. Depois, degrau novo.", "Your body adapts. Then, a new step.", "Le corps assimile. Ensuite, nouvelle marche.", "Der Körper passt sich an. Dann die nächste Stufe."),
("Grátis", "Free", "Gratuit", "Kostenlos"),
("Desafio Sobe 21", "Sobe 21 Challenge", "Défi Sobe 21", "Sobe-21-Challenge"),
("21 dias de treino guiado, de graça, para começar 2027 subindo o primeiro degrau. Em casa, sem equipamento.",
 "21 days of guided training, free, to start 2027 by climbing the first step. At home, no equipment.",
 "21 jours d'entraînement guidé, gratuits, pour commencer 2027 en montant la première marche. À la maison, sans matériel.",
 "21 Tage geführtes Training, kostenlos, um 2027 mit der ersten Stufe zu beginnen. Zu Hause, ohne Geräte."),
("Começa 04/01/2027", "Starts 4 January 2027", "Début le 4 janvier 2027", "Start am 4. Januar 2027"),
("Quero participar →", "I'm in →", "Je participe →", "Ich mache mit →"),
("Planos", "Plans", "Formules", "Pläne"),
("Escolha o seu", "Choose your", "Choisissez votre", "Wähle deinen"),
("ritmo", "pace", "rythme", "Rhythmus"),
("Essencial", "Essential", "Essentiel", "Essenziell"),
("/mês", "/month", "/mois", "/Monat"),
("Planilha do seu degrau", "Your step's plan", "Le programme de votre marche", "Plan deiner Stufe"),
("Nova a cada 4 semanas", "New every 4 weeks", "Nouveau toutes les 4 semaines", "Alle 4 Wochen neu"),
("Vídeos de todos os exercícios", "Videos of every exercise", "Vidéos de tous les exercices", "Videos zu allen Übungen"),
("Check-in e gráficos de evolução", "Check-ins and progress charts", "Bilans et graphiques d'évolution", "Check-ins und Fortschrittsdiagramme"),
("Assinar", "Subscribe", "S'abonner", "Abonnieren"),
("R$ 39,90/mês", "R$ 39.90/month", "39,90 R$/mois", "39,90 R$/Monat"),
("Mais completo", "Most complete", "Le plus complet", "Am umfassendsten"),
("Acompanhado", "Coached", "Accompagné", "Begleitet"),
("Tudo do Essencial", "Everything in Essential", "Tout l'Essentiel", "Alles aus Essenziell"),
("Ajuste do treino a cada 2 semanas pelo profissional", "Workout adjusted every 2 weeks by a professional", "Ajustement du programme toutes les 2 semaines par un professionnel", "Trainingsanpassung alle 2 Wochen durch einen Profi"),
("Dúvidas pelo WhatsApp em até 24h", "Questions answered on WhatsApp within 24h", "Questions par WhatsApp, réponse sous 24 h", "Fragen per WhatsApp, Antwort innerhalb von 24 Std."),
("Tudo do Acompanhado", "Everything in Coached", "Tout l'Accompagné", "Alles aus Begleitet"),
("Videochamada mensal de 30 min", "Monthly 30-min video call", "Appel vidéo mensuel de 30 min", "Monatlicher 30-Min.-Videocall"),
("Correção de execução por vídeo", "Technique feedback by video", "Correction de l'exécution par vidéo", "Technik-Feedback per Video"),
("50 vagas de fundador:", "50 founder spots:", "50 places fondateur :", "50 Gründerplätze:"),
("Essencial por", "Essential for", "Essentiel à", "Essenziell für"),
("enquanto mantiver a assinatura.", "for as long as you keep your subscription.", "tant que vous gardez l'abonnement.", "solange dein Abo aktiv bleibt."),
("Garantir minha vaga", "Save my spot", "Réserver ma place", "Platz sichern"),
("Também haverá plano anual. Vendas abrem no sábado, 12/12, às 9h. Cartão de crédito ou Pix, pela página segura do Asaas. Sem fidelidade: cancele quando quiser, e com 7 dias de arrependimento com devolução integral.",
 "Prices in Brazilian reais (BRL). For now, payments are available in Brazil only (Brazilian credit card or Pix, via Asaas); outside Brazil, join the list and we'll let you know. No lock-in: cancel anytime, with a 7-day full refund window. The app is in Portuguese for now.",
 "Prix en réais brésiliens (BRL). Pour l'instant, le paiement n'est disponible qu'au Brésil (carte brésilienne ou Pix, via Asaas) ; hors du Brésil, rejoignez la liste et nous vous préviendrons. Sans engagement : résiliable à tout moment, avec 7 jours de rétractation et remboursement intégral. L'appli est pour l'instant en portugais.",
 "Preise in brasilianischen Real (BRL). Zahlungen sind derzeit nur in Brasilien möglich (brasilianische Kreditkarte oder Pix über Asaas); außerhalb Brasiliens trag dich in die Liste ein, wir melden uns. Keine Mindestlaufzeit: jederzeit kündbar, 7 Tage Widerruf mit voller Rückerstattung. Die App ist vorerst auf Portugiesisch."),
("Quem está por trás", "Who's behind it", "Qui est derrière", "Wer dahintersteht"),
("Profissional de Educação Física e responsável técnico da DEGRAU. Todos os planos, exercícios e regras de evolução passam pelo olhar dele antes de chegar até você.",
 "Physical Education professional and DEGRAU's technical lead. Every plan, exercise and progression rule is reviewed by him before it reaches you.",
 "Professionnel de l'éducation physique et responsable technique de DEGRAU. Chaque programme, exercice et règle de progression passe par lui avant de vous parvenir.",
 "Sportwissenschaftler und fachlich Verantwortlicher von DEGRAU. Jeder Plan, jede Übung und jede Progressionsregel wird von ihm geprüft, bevor sie dich erreicht."),
("Dúvidas", "Questions", "Questions", "Fragen"),
("Perguntas", "Frequently asked", "Questions", "Häufige"),
("frequentes", "questions", "fréquentes", "Fragen"),
("Sou iniciante. A DEGRAU serve para mim?", "I'm a beginner. Is DEGRAU for me?", "Je débute. DEGRAU est-elle pour moi ?", "Ich bin Anfänger. Ist DEGRAU etwas für mich?"),
("Sim. O Degrau 1 foi feito justamente para quem nunca treinou ou está voltando depois de muito tempo. Você começa leve, aprende o movimento e só sobe quando estiver pronto.",
 "Yes. Step 1 was made for people who have never trained or are coming back after a long break. You start light, learn the movement and only move up when you're ready.",
 "Oui. La Marche 1 est faite pour ceux qui ne se sont jamais entraînés ou qui reprennent après une longue pause. Vous commencez doucement, apprenez le mouvement et ne montez que lorsque vous êtes prêt.",
 "Ja. Stufe 1 ist genau für alle gemacht, die noch nie trainiert haben oder nach langer Pause wieder einsteigen. Du startest leicht, lernst die Bewegung und steigst erst auf, wenn du bereit bist."),
("Preciso de academia ou de equipamento?", "Do I need a gym or equipment?", "Faut-il une salle ou du matériel ?", "Brauche ich ein Studio oder Geräte?"),
("Não. Há treinos sem nenhum equipamento, com halteres ou elástico e para academia. Você escolhe no teste de nível.",
 "No. There are no-equipment workouts, dumbbell or band workouts, and gym workouts. You choose in the level test.",
 "Non. Il y a des séances sans matériel, avec haltères ou élastique, et en salle. Vous choisissez lors du test de niveau.",
 "Nein. Es gibt Trainings ohne Geräte, mit Kurzhanteln oder Band und fürs Studio. Du wählst im Level-Test."),
("E quando eu viajo?", "What about when I travel?", "Et quand je voyage ?", "Und wenn ich reise?"),
('Você continua no seu degrau. No app, toca em "Estou viajando" e o treino do dia vira uma versão sem equipamento, para fazer no quarto do hotel, ou uma versão para a academia do hotel. Sem perder a sequência.',
 'You stay on your step. In the app, tap "I\'m travelling" and today\'s workout turns into a no-equipment version for your hotel room, or a version for the hotel gym. You keep your streak.',
 "Vous restez sur votre marche. Dans l'appli, touchez « Je voyage » et la séance du jour devient une version sans matériel pour la chambre d'hôtel, ou une version pour la salle de l'hôtel. Sans perdre votre série.",
 "Du bleibst auf deiner Stufe. Tippe in der App auf „Ich bin unterwegs“ und das heutige Training wird zur Version ohne Geräte fürs Hotelzimmer oder für das Hotel-Fitnessstudio. Deine Serie bleibt erhalten."),
("Quanto tempo por dia?", "How much time per day?", "Combien de temps par jour ?", "Wie viel Zeit pro Tag?"),
("De 20 a 45 minutos, de 2 a 5 vezes por semana. Você informa o tempo que tem e o treino se adapta.",
 "20 to 45 minutes, 2 to 5 times a week. You tell us how much time you have and the workout adapts.",
 "De 20 à 45 minutes, 2 à 5 fois par semaine. Vous indiquez votre temps disponible et la séance s'adapte.",
 "20 bis 45 Minuten, 2- bis 5-mal pro Woche. Du gibst deine Zeit an und das Training passt sich an."),
("Vocês prometem quantos quilos?", "How many kilos do you promise?", "Combien de kilos promettez-vous ?", "Wie viele Kilo versprecht ihr?"),
("Não prometemos quilos nem prazos, porque cada corpo responde num ritmo. O que garantimos é um plano que evolui com você e o acompanhamento da sua evolução: força, medidas, disposição e constância.",
 "We don't promise kilos or deadlines, because every body responds at its own pace. What we guarantee is a plan that evolves with you and tracking of your progress: strength, measurements, energy and consistency.",
 "Nous ne promettons ni kilos ni délais, car chaque corps réagit à son rythme. Nous garantissons un programme qui évolue avec vous et le suivi de vos progrès : force, mensurations, énergie et régularité.",
 "Wir versprechen weder Kilos noch Fristen, denn jeder Körper reagiert in seinem eigenen Tempo. Wir garantieren einen Plan, der mit dir wächst, und die Begleitung deines Fortschritts: Kraft, Maße, Energie und Konstanz."),
("Tem dieta?", "Is there a diet?", "Y a-t-il un régime ?", "Gibt es eine Diät?"),
("A DEGRAU cuida do treino. Plano alimentar individual é trabalho do nutricionista. Nos conteúdos falamos de hábitos gerais, como sono, água e comida de verdade.",
 "DEGRAU takes care of training. Individual meal plans are a nutritionist's job. In our content we talk about general habits, like sleep, water and real food.",
 "DEGRAU s'occupe de l'entraînement. Un plan alimentaire individuel relève d'un nutritionniste. Dans nos contenus, nous parlons d'habitudes générales : sommeil, eau et vraie nourriture.",
 "DEGRAU kümmert sich ums Training. Individuelle Ernährungspläne sind Aufgabe von Ernährungsfachleuten. In unseren Inhalten geht es um allgemeine Gewohnheiten wie Schlaf, Wasser und echtes Essen."),
("Tenho dor, lesão ou algum problema de saúde. Posso fazer?", "I have pain, an injury or a health condition. Can I join?", "J'ai une douleur, une blessure ou un problème de santé. Puis-je participer ?", "Ich habe Schmerzen, eine Verletzung oder ein Gesundheitsproblem. Kann ich mitmachen?"),
("Antes de começar, todo aluno responde um questionário de prontidão para atividade física (PAR-Q). Se houver qualquer sinal de alerta, você precisa de liberação médica antes de iniciar.",
 "Before starting, every member answers a physical activity readiness questionnaire (PAR-Q). If there is any warning sign, you need medical clearance before you begin.",
 "Avant de commencer, chaque membre répond à un questionnaire d'aptitude à l'activité physique (Q-AAP). En cas de signal d'alerte, un avis médical est nécessaire avant de commencer.",
 "Vor dem Start beantwortet jedes Mitglied einen Fragebogen zur Trainingsbereitschaft (PAR-Q). Gibt es ein Warnzeichen, brauchst du vorher eine ärztliche Freigabe."),
("Posso cancelar quando quiser?", "Can I cancel anytime?", "Puis-je résilier quand je veux ?", "Kann ich jederzeit kündigen?"),
("Sim. Não há fidelidade nos planos mensais, e o cancelamento é feito pelo próprio app. Nos primeiros 7 dias, você tem direito a arrependimento com devolução integral.",
 "Yes. Monthly plans have no lock-in, and you cancel right in the app. In the first 7 days you're entitled to a full refund.",
 "Oui. Les formules mensuelles sont sans engagement et la résiliation se fait dans l'appli. Pendant les 7 premiers jours, vous avez droit à un remboursement intégral.",
 "Ja. Monatspläne haben keine Mindestlaufzeit, und du kündigst direkt in der App. In den ersten 7 Tagen erhältst du dein Geld voll zurück."),
("Abertura em 12/12, às 9h. Entre na lista e seja avisado antes de todo mundo, com preço de fundador.",
 "Opening on 12 December. Join the list to hear first, with founder pricing.",
 "Ouverture le 12 décembre. Rejoignez la liste pour être prévenu en premier, avec le tarif fondateur.",
 "Start am 12. Dezember. Trag dich ein und erfahre es zuerst, mit Gründerpreis."),
("Entrar na lista pelo Instagram →", "Join the list →", "Rejoindre la liste →", "Auf die Liste →"),
("Seguir @degrau.fit", "Follow @degrau.fit", "Suivre @degrau.fit", "@degrau.fit folgen"),
("© 2026 DEGRAU · Treino online", "© 2026 DEGRAU · Online training", "© 2026 DEGRAU · Entraînement en ligne", "© 2026 DEGRAU · Online-Training"),
("Responsável técnico: Eduardo Geremias Lopes · CREF3/SC 009244", "Technical lead: Eduardo Geremias Lopes · CREF3/SC 009244 (Brazil)", "Responsable technique : Eduardo Geremias Lopes · CREF3/SC 009244 (Brésil)", "Fachlich verantwortlich: Eduardo Geremias Lopes · CREF3/SC 009244 (Brasilien)"),
("As orientações deste site são gerais e não substituem avaliação médica ou profissional individual.",
 "The guidance on this site is general and does not replace individual medical or professional assessment.",
 "Les conseils de ce site sont généraux et ne remplacent pas un avis médical ou professionnel individuel.",
 "Die Hinweise auf dieser Website sind allgemein und ersetzen keine individuelle ärztliche oder fachliche Beratung."),
("Termos de uso", "Terms of use (PT)", "Conditions d'utilisation (PT)", "Nutzungsbedingungen (PT)"),
("Privacidade", "Privacy (PT)", "Confidentialité (PT)", "Datenschutz (PT)"),
# lista.html
("Lista de fundadores · DEGRAU", "Founders list · DEGRAU", "Liste des fondateurs · DEGRAU", "Gründerliste · DEGRAU"),
("Entre na lista de fundadores da DEGRAU e participe do Desafio Sobe 21, grátis, a partir de 04/01/2027.",
 "Join the DEGRAU founders list and take part in the free Sobe 21 Challenge from 4 January 2027.",
 "Rejoignez la liste des fondateurs DEGRAU et participez au Défi Sobe 21, gratuit, à partir du 4 janvier 2027.",
 "Trag dich in die DEGRAU-Gründerliste ein und mach ab dem 4. Januar 2027 bei der kostenlosen Sobe-21-Challenge mit."),
("Lista de", "Founders", "Liste des", "Gründer-"),
("fundadores", "list", "fondateurs", "liste"),
("Abertura em 12/12, às 9h. Quem está na lista é avisado antes de todo mundo.", "Opening on 12 December. People on the list hear first.", "Ouverture le 12 décembre. Les inscrits sont prévenus en premier.", "Start am 12. Dezember. Wer auf der Liste steht, erfährt es zuerst."),
("Desafio Sobe 21 grátis, a partir de 04/01", "Free Sobe 21 Challenge from 4 January", "Défi Sobe 21 gratuit dès le 4 janvier", "Kostenlose Sobe-21-Challenge ab 4. Januar"),
("Prioridade nas 50 vagas com preço de fundador", "Priority for the 50 founder-price spots", "Priorité sur les 50 places au tarif fondateur", "Vorrang bei den 50 Plätzen zum Gründerpreis"),
("Sem compromisso: entrar na lista não é assinatura", "No commitment: joining the list is not a subscription", "Sans engagement : s'inscrire n'est pas un abonnement", "Unverbindlich: Die Liste ist kein Abo"),
("Seu nome", "Your name", "Votre nom", "Dein Name"),
("com DDD (opcional, para avisos do desafio)", "with country code (optional, for challenge updates)", "avec l'indicatif (facultatif, pour les infos du défi)", "mit Vorwahl (optional, für Challenge-Infos)"),
("Onde você mais vai treinar?", "Where will you train most?", "Où allez-vous vous entraîner le plus ?", "Wo wirst du am meisten trainieren?"),
("Escolha…", "Choose…", "Choisir…", "Auswählen…"),
("Em casa, sem equipamento", "At home, no equipment", "À la maison, sans matériel", "Zu Hause, ohne Geräte"),
("Em casa, com halter ou elástico", "At home, with dumbbells or bands", "À la maison, avec haltères ou élastique", "Zu Hause, mit Hanteln oder Band"),
("Na academia", "At the gym", "En salle", "Im Fitnessstudio"),
("Viajo muito (hotel)", "I travel a lot (hotel)", "Je voyage beaucoup (hôtel)", "Ich reise viel (Hotel)"),
("Ao ar livre (parque, praça)", "Outdoors (park)", "En plein air (parc)", "Draußen (Park)"),
("Varia, cada dia num lugar", "It varies", "Ça varie", "Wechselnd"),
("Seu objetivo principal", "Your main goal", "Votre objectif principal", "Dein Hauptziel"),
("Emagrecer", "Lose weight", "Perdre du poids", "Abnehmen"),
("Ficar mais forte", "Get stronger", "Être plus fort", "Stärker werden"),
("Os dois", "Both", "Les deux", "Beides"),
("Quero participar do Desafio Sobe 21 (grátis)", "I want to join the Sobe 21 Challenge (free)", "Je veux participer au Défi Sobe 21 (gratuit)", "Ich will bei der Sobe-21-Challenge mitmachen (kostenlos)"),
("Aceito receber contato da DEGRAU por e-mail e WhatsApp sobre o lançamento. Posso pedir para sair da lista quando quiser.",
 "I agree to be contacted by DEGRAU by email and WhatsApp about the launch. I can leave the list at any time.",
 "J'accepte d'être contacté par DEGRAU par e-mail et WhatsApp au sujet du lancement. Je peux quitter la liste à tout moment.",
 "Ich bin einverstanden, dass DEGRAU mich per E-Mail und WhatsApp zum Start kontaktiert. Ich kann mich jederzeit austragen."),
("Entrar na lista →", "Join the list →", "Rejoindre la liste →", "Eintragen →"),
("Pronto! Você está na lista de fundadores. 🎉", "Done! You're on the founders list. 🎉", "C'est fait ! Vous êtes sur la liste des fondateurs. 🎉", "Fertig! Du stehst auf der Gründerliste. 🎉"),
("Agora é só", "Now just", "Maintenant,", "Jetzt nur noch"),
("subir.", "climb.", "montez.", "aufsteigen."),
("Vamos te avisar antes de todo mundo. Enquanto isso, siga a gente no Instagram para os treinos e dicas.",
 "We'll let you know before anyone else. Meanwhile, follow us on Instagram for workouts and tips.",
 "Nous vous préviendrons avant tout le monde. En attendant, suivez-nous sur Instagram pour les séances et conseils.",
 "Wir sagen dir zuerst Bescheid. Folge uns bis dahin auf Instagram für Trainings und Tipps."),
("Seguir @degrau.fit →", "Follow @degrau.fit →", "Suivre @degrau.fit →", "@degrau.fit folgen →"),
("Seus dados são usados só para avisar sobre o lançamento da DEGRAU e não são compartilhados. Responsável técnico: Eduardo Geremias Lopes · CREF3/SC 009244.",
 "Your data is used only to notify you about the DEGRAU launch and is not shared. Technical lead: Eduardo Geremias Lopes · CREF3/SC 009244.",
 "Vos données servent uniquement à vous informer du lancement de DEGRAU et ne sont pas partagées. Responsable technique : Eduardo Geremias Lopes · CREF3/SC 009244.",
 "Deine Daten werden nur genutzt, um dich über den Start von DEGRAU zu informieren, und nicht weitergegeben. Fachlich verantwortlich: Eduardo Geremias Lopes · CREF3/SC 009244."),
]

# textos dentro de JavaScript (mensagens do formulário)
JS = [
("Escreva seu nome.", "Please enter your name.", "Indiquez votre nom.", "Bitte gib deinen Namen ein."),
("Confira o e-mail.", "Please check your email.", "Vérifiez l'e-mail.", "Bitte prüfe die E-Mail."),
("Confira o WhatsApp, com DDD.", "Please check the WhatsApp number.", "Vérifiez le numéro WhatsApp.", "Bitte prüfe die WhatsApp-Nummer."),
("Escolha onde pretende treinar.", "Choose where you'll train.", "Choisissez où vous allez vous entraîner.", "Wähle, wo du trainierst."),
("Escolha seu objetivo.", "Choose your goal.", "Choisissez votre objectif.", "Wähle dein Ziel."),
("Para entrar na lista, marque o aceite de contato.", "To join the list, tick the contact consent.", "Pour vous inscrire, cochez le consentement.", "Bitte bestätige die Einwilligung."),
("Enviando…", "Sending…", "Envoi…", "Wird gesendet…"),
("Entrar na lista →", "Join the list →", "Rejoindre la liste →", "Eintragen →"),
("Não conseguimos enviar agora. Tente de novo em instantes ou chame a gente no Instagram @degrau.fit.",
 "We couldn't send it right now. Please try again shortly or message us on Instagram @degrau.fit.",
 "Envoi impossible pour le moment. Réessayez dans un instant ou écrivez-nous sur Instagram @degrau.fit.",
 "Senden ist gerade nicht möglich. Versuch es gleich nochmal oder schreib uns auf Instagram @degrau.fit."),
]

NOMES = {"pt": "PT", "en": "EN", "fr": "FR", "de": "DE"}

def seletor(atual, pagina):
    links = []
    for c in ("pt", "en", "fr", "de"):
        href = ("/" if c == "pt" else f"/{c}/") + ("" if pagina == "index" else "lista")
        estilo = "color:#C8F135;font-weight:800" if c == atual else "color:#9AA0A8"
        links.append(f'<a href="{href}" hreflang="{c}" style="{estilo};text-decoration:none;font-size:13px">{NOMES[c]}</a>')
    return '<span class="langs" style="display:flex;gap:10px;align-items:center">' + "".join(links) + "</span>"

def hreflang(pagina):
    caminho = "" if pagina == "index" else "lista"
    tags = [f'<link rel="alternate" hreflang="pt-BR" href="https://degrau.fit/{caminho}">']
    for c in ("en", "fr", "de"):
        tags.append(f'<link rel="alternate" hreflang="{c}" href="https://degrau.fit/{c}/{caminho}">')
    return "\n".join(tags)

def traduzir(html, i, lang, ogloc, pagina):
    for linha in sorted(T, key=lambda t: -len(t[0])):
        pt, alvo = linha[0], linha[i]
        esc = re.escape(pt)
        html = re.sub(r'>(\s*)' + esc + r'(\s*)<', lambda m: '>' + m.group(1) + alvo + m.group(2) + '<', html)
        html = re.sub(r'(content|placeholder|aria-label)="' + esc + '"', lambda m: f'{m.group(1)}="{alvo}"', html)
    for linha in JS:
        html = html.replace("'" + linha[0] + "'", "'" + linha[i].replace("'", "\\'") + "'")
    html = html.replace('<html lang="pt-BR">', f'<html lang="{lang}">').replace('content="pt_BR"', f'content="{ogloc}"')
    # links internos
    html = html.replace('href="/app?plano=', 'href="/app?lang=' + lang + '&plano=')
    html = html.replace('href="#topo"', 'href="#topo"')
    html = html.replace("a.setAttribute('href', '/lista' + qs);", f"a.setAttribute('href', '/{lang}/lista' + qs);")
    html = html.replace('<a class="logo" href="/">', f'<a class="logo" href="/{lang}/">')
    return html

def inserir_extras(html, atual, pagina):
    html = html.replace("</head>", hreflang(pagina) + "\n</head>", 1)
    if pagina == "index":
        html = re.sub(r'(<a class="btn sm" href="https://ig\.me/m/degrau\.fit"[^>]*>[^<]*</a>)',
                      lambda m: '<span style="display:flex;gap:14px;align-items:center">' + seletor(atual, pagina) + m.group(1) + '</span>', html, count=1)
    else:
        html = html.replace('</a>\n\n  <div id="intro">', '</a>\n  <div style="margin:-24px 0 24px">' + seletor(atual, pagina) + '</div>\n\n  <div id="intro">', 1)
    return html

for pagina, arquivo in (("index", "index.html"), ("lista", "lista.html")):
    original = open(os.path.join(BASE, arquivo)).read()
    # versão em português também ganha o seletor e o hreflang (idempotente)
    if 'class="langs"' not in original:
        open(os.path.join(BASE, arquivo), "w").write(inserir_extras(original, "pt", pagina))
        original = open(os.path.join(BASE, arquivo)).read()
    base_sem_extras = original
    for i, (lang, (code, ogloc)) in enumerate(LANGS.items(), start=1):
        os.makedirs(os.path.join(BASE, lang), exist_ok=True)
        html = traduzir(base_sem_extras, i, code, ogloc, pagina)
        # ajusta o seletor para destacar o idioma atual
        html = re.sub(r'<span class="langs".*?</span>', seletor(lang, pagina), html, count=1, flags=re.S)
        destino = os.path.join(BASE, lang, "index.html" if pagina == "index" else "lista.html")
        open(destino, "w").write(html)
        print("ok", destino)
