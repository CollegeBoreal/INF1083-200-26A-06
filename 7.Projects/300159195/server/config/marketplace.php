<?php
return [
 'video_bytes'=>8388608, // Un MP4 facultatif par annonce. 0 désactive les nouveaux ajouts.
 'min_photos'=>1, 'max_photos'=>8, 'photo_bytes'=>2097152, 'title_max'=>100, 'description_max'=>2500,
 'categories'=>['home'=>'Maison','sports'=>'Sports','electronics'=>'Électronique','clothing'=>'Vêtements','vehicles'=>'Véhicules','other'=>'Autres'],
 'conditions'=>['new'=>'Neuf','very_good'=>'Comme neuf','good'=>'Bon état','repair'=>'À réparer'],
 'handoffs'=>['pickup'=>'À récupérer sur place','delivery'=>'Livraison possible'],
 'fields'=>['electronics'=>['model'=>['label'=>'Marque et modèle','type'=>'text']],
           'clothing'=>['size'=>['label'=>'Taille','type'=>'text']],
           'vehicles'=>['year'=>['label'=>'Année','type'=>'number'],'km'=>['label'=>'Kilométrage','type'=>'number']]]
];
