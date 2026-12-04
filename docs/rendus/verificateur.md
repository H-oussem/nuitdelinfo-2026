# Le Vérificateur · Défi A2TS « Info ou intox ? »

**Ce que c'est.** Le Vérificateur ({site}/verifier) est l'atelier du Musée des Mémoires du Futur. Chaque œuvre y porte un statut (documenté, projeté, fictionnel). Le Vérificateur applique la même exigence à n'importe quel texte : il ne dit pas « vrai » ou « faux », il dit quelle **preuve** le texte donne, et ce qui aiderait à le vérifier.

**Tester en 3 minutes.**
1. Ouvrir {site}/verifier et cliquer sur les 4 exemples :
   - « fiable » → niveau **élevé** ;
   - « trompeur » → **faible** ;
   - « incertain » → **moyen** ;
   - « futur » → **moyen** (plausibilité).
2. Coller un texte libre de 20 caractères ou plus.
3. En terminal : `curl --data-urlencode "texte=..." {site}/verifier`.

**La méthode.**
- **Des règles déterministes, pas une IA qui juge.** Le même texte donne toujours le même résultat.
- **Deux modes, détectés phrase par phrase.**
  - **Passé : niveau de preuve.** Des points pour les sources indépendantes, les sources nommées et les dates précises ; des points en moins pour les mots absolus, le ton sensationnel, les sources vagues et les chiffres sans origine.
  - **Futur : plausibilité.** Des points pour un mécanisme expliqué, une projection nommée ou une étape d'aujourd'hui ; des points en moins pour une certitude sur l'avenir ou un saut invraisemblable.
- **Seuils publics** : faible, moyen ou élevé.
- **Le résultat montre l'incertitude** : les règles déclenchées avec leurs points, « Ce qui aiderait », et « Ce que nous n'avons pas pu vérifier ».

**L'IA (Groq).**
- Dans un panneau séparé, elle découpe le texte en affirmations et propose quoi vérifier.
- Elle ne lit jamais le verdict et ne le change jamais.
- Sans IA (panne, délai de 6 s, curl), le verdict reste identique.
- Les exemples utilisent un cache.

**Le registre** ({site}/registre) garde un extrait de 120 caractères, avec e-mails et téléphones masqués.

**Limites honnêtes.**
- Nous n'ouvrons jamais les liens.
- Plusieurs sites ne sont pas forcément des sources indépendantes.
- L'extraction par expressions régulières rate la négation et l'ironie.
- C'est un barème, pas une probabilité de vérité : faible ne veut pas dire faux, élevé ne veut pas dire vrai.

Présentation complète : {site}/methode.
