// Indices originaux disponibles lorsque le catalogue ou les portraits sont indisponibles.
(() => {
  const anime = [
    ["20", "Naruto", 2002, ["Aventure", "Action"], "Les candidats à un examen doivent réunir deux rouleaux dans une forêt avant de rejoindre la tour centrale."],
    ["16498", "Attack on Titan", 2013, ["Action", "Drame"], "Trois murs concentriques portent des prénoms. La population croit que sa survie dépend de leurs portes."],
    ["40748", "Jujutsu Kaisen", 2020, ["Fantastique", "Action"], "Un lycéen avale un objet maudit pour sauver ses camarades et devient le réceptacle de son ancien propriétaire."],
    ["11061", "Hunter × Hunter", 2011, ["Aventure", "Action"], "Un concours commence par une longue course dans un tunnel. Une licence attend les rares candidats qui réussiront toutes les épreuves."],
    ["22319", "Tokyo Ghoul", 2014, ["Fantastique", "Drame"], "Après une greffe inattendue, un étudiant découvre pourquoi certains habitués d’un petit café évitent la nourriture ordinaire."],
    ["21", "One Piece", 1999, ["Aventure", "Comédie"], "Un équipage suit une aiguille qui mémorise le magnétisme des îles. Une boussole ordinaire lui serait de peu de secours."],
    ["38000", "Demon Slayer", 2019, ["Fantastique", "Action"], "Un vendeur de charbon voyage avec une caisse en bois sur le dos. Sa sœur s’y abrite du soleil."],
    ["31964", "My Hero Academia", 2016, ["Action", "Comédie"], "À l’entrée d’un lycée spécialisé, les candidats affrontent des robots. Des points sont aussi accordés pour les sauvetages."],
    ["1535", "Death Note", 2006, ["Mystère", "Thriller"], "Un détective utilise une émission de télévision régionale pour préciser où vit un adversaire qui frappe à distance."],
    ["5114", "Fullmetal Alchemist: Brotherhood", 2009, ["Aventure", "Drame"], "Deux frères quittent leur village pour retrouver leurs corps. L’un voyage à l’intérieur d’une armure vide."]
  ].map(([id, title, year, genres, clue]) => ({id: "local-" + id, title, year, genres, clue}));

  function character(name, ...clues) {
    return {name, clues};
  }

  const characters = {
    20: [
      character("Naruto Uzumaki", "J’adore les ramen.", "Mon bandeau porte une feuille.", "Je rêve de devenir Hokage."),
      character("Sasuke Uchiha", "J’ai grandi à Konoha.", "J’apprends le Chidori.", "L’emblème de mon clan est un éventail."),
      character("Sakura Haruno", "Je débute dans l’équipe sept.", "Tsunade me forme à la médecine.", "Mes cheveux sont roses."),
      character("Kakashi Hatake", "Je suis souvent en retard.", "Je teste mes élèves avec des clochettes.", "Mon bandeau cache généralement un œil.")
    ],
    16498: [
      character("Eren Jäger", "Ma maison se trouvait à Shiganshina.", "Je rêve de voir au-delà des murs.", "Je peux devenir le Titan Assaillant."),
      character("Mikasa Ackerman", "J’excelle dans les exercices militaires.", "Je veille sur mon ami d’enfance.", "Je porte une écharpe rouge."),
      character("Armin Arlelt", "Je préfère réfléchir avant de foncer.", "Un livre m’a fait rêver du monde extérieur.", "J’aimerais voir la mer avec Eren."),
      character("Livaï Ackerman", "Je tiens beaucoup à la propreté.", "Je commande une escouade du bataillon.", "On me surnomme le soldat le plus fort de l’humanité.")
    ],
    40748: [
      character("Yuji Itadori", "Je faisais partie d’un club d’occultisme.", "Mes capacités physiques étonnent mes camarades.", "Je deviens le réceptacle de Sukuna."),
      character("Megumi Fushiguro", "J’étudie à l’école de Tokyo.", "J’invoque des chiens divins.", "Ma technique utilise dix ombres."),
      character("Nobara Kugisaki", "Je viens de la campagne.", "Ma technique fait intervenir une poupée de paille.", "Je combats avec des clous et un marteau."),
      character("Satoru Gojo", "J’enseigne à Tokyo.", "Je couvre souvent mes yeux.", "Je maîtrise aussi bien l’Infini que le Sixième Œil.")
    ],
    11061: [
      character("Gon Freecss", "Je viens de l’île de la Baleine.", "Une canne à pêche m’accompagne à mes débuts.", "Je cherche mon père, Ging."),
      character("Kirua Zoldik", "J’apprécie les sucreries.", "Je passe l’examen avec un skateboard.", "Ma famille d’assassins vit sur le mont Kukuru."),
      character("Kurapika", "Je recherche des objets volés à mon peuple.", "Je matérialise des chaînes.", "Mes yeux deviennent écarlates."),
      character("Leorio Paradinight", "Je passe l’examen en costume.", "Je transporte souvent une mallette.", "Je veux devenir médecin.")
    ],
    22319: [
      character("Ken Kaneki", "J’aime lire les romans de Sen Takatsuki.", "J’apprends à préparer le café.", "Après une greffe, un seul de mes yeux change d’aspect."),
      character("Touka Kirishima", "Je travaille à l’Antique.", "Mon kagune rappelle une aile.", "Les enquêteurs me surnomment le Lapin."),
      character("Hideyoshi Nagachika", "J’ai une personnalité très sociable.", "Je remarque les changements chez mon ami étudiant.", "Ken me surnomme Hide."),
      character("Shû Tsukiyama", "J’ai un goût prononcé pour la littérature.", "La présence de Kaneki éveille ma curiosité.", "On me surnomme le Gourmet.")
    ],
    21: [
      character("Monkey D. Luffy", "Je raffole de viande.", "Mes bras peuvent s’allonger.", "Shanks m’a confié un chapeau de paille."),
      character("Roronoa Zoro", "Mon sens de l’orientation laisse à désirer.", "Je veux dépasser Mihawk.", "Je manie trois sabres à la fois."),
      character("Nami", "Je collectionne les cartes.", "Les mandariniers me rappellent ma famille.", "Je suis la navigatrice de l’équipage."),
      character("Sanji", "J’ai travaillé sur le Baratie.", "Je rêve de trouver All Blue.", "Je cuisine et me bats avec les pieds.")
    ],
    38000: [
      character("Tanjiro Kamado", "Mon odorat est exceptionnel.", "Je porte une veste à damiers.", "Je protège ma petite sœur Nezuko."),
      character("Nezuko Kamado", "Je voyage souvent à l’abri du soleil.", "Mon kimono porte un motif rose.", "Je garde un morceau de bambou entre les dents."),
      character("Zenitsu Agatsuma", "Mon ouïe est particulièrement fine.", "Mon courage surprend quand je m’endors.", "J’utilise le souffle de la Foudre."),
      character("Inosuke Hashibira", "J’ai grandi dans les montagnes.", "Mes deux sabres ont des lames dentelées.", "Je porte un masque de sanglier.")
    ],
    31964: [
      character("Izuku Midoriya", "Je prends des notes sur les héros.", "J’admire All Might depuis l’enfance.", "Mon nom de héros est Deku."),
      character("Katsuki Bakugo", "Je suis un camarade d’enfance de Deku.", "Mes gantelets rappellent des grenades.", "Ma sueur me permet de créer des explosions."),
      character("Ochaco Uraraka", "Je voudrais aider financièrement mes parents.", "Mon costume comporte un casque arrondi.", "Je peux annuler la gravité de ce que je touche."),
      character("Shoto Todoroki", "Je fais partie de la seconde A.", "Mes cheveux sont rouges et blancs.", "J’utilise la glace d’un côté et le feu de l’autre.")
    ],
    1535: [
      character("Light Yagami", "Mon père travaille dans la police.", "Je trouve un objet tombé dans la cour.", "Mes partisans m’appellent Kira."),
      character("L", "Je travaille sous un pseudonyme.", "Je m’assois souvent accroupi.", "Je mange des sucreries en enquêtant sur Kira."),
      character("Ryuk", "Je m’ennuie dans mon monde.", "J’observe un lycéen utiliser mon carnet.", "Les pommes humaines sont mon péché mignon."),
      character("Misa Amane", "Je travaille comme mannequin.", "Rem veille sur moi.", "J’obtiens les yeux de shinigami.")
    ],
    5114: [
      character("Edward Elric", "Je viens de Resembool.", "Mon bras droit est une prothèse mécanique.", "On me surnomme l’Alchimiste Fullmetal."),
      character("Alphonse Elric", "J’aime beaucoup les chats.", "Mon frère aîné m’accompagne.", "Mon âme est liée à une armure."),
      character("Winry Rockbell", "J’ai grandi avec les frères Elric.", "Ma grand-mère s’appelle Pinako.", "Je répare les prothèses mécaniques d’Edward."),
      character("Roy Mustang", "Je suis officier dans l’armée d’Amestris.", "Mes gants portent un cercle de transmutation.", "Un claquement de doigts suffit à produire mes flammes.")
    ]
  };
  globalThis.AnimeDleClues = {anime, characters};
})();
