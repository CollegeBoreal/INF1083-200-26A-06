<?php
function price(mixed $v): string {
    if(!is_scalar($v)||!preg_match('/^\d{1,8}(?:[.,]\d{1,2})?$/D',(string)$v))reject(422,'Prix invalide.');
    return str_replace(',','.',(string)$v);
}
function selection(): string {
    return "SELECT l.*,u.name AS seller_name,(SELECT id FROM listing_photos p WHERE p.listing_id=l.id ORDER BY p.position LIMIT 1) AS cover,
    EXISTS(SELECT 1 FROM favorites f WHERE f.listing_id=l.id AND f.user_id=?) AS saved FROM listings l JOIN users u ON u.id=l.seller_id ";
}
function detail(int $id): array {
    $l=one(selection()."WHERE l.id=? AND l.status<>'deleted'",[me(false),$id]);if(!$l)reject(404,'Annonce introuvable.');
    $l['has_video'] = !empty($l['video_file']);
    unset($l['video_file']);
    $l['photos']=sql('SELECT id,position FROM listing_photos WHERE listing_id=? ORDER BY position',[$id])->fetchAll();
    $l['extras']=json_decode($l['extras']);unset($l['request_id']);return $l;
}
function browse(string $op,array $d): array {
    $u=me($op!=='explore');$p=[$u];$w=["l.status<>'deleted'"];
    if($op==='mine'){$w[]='l.seller_id=?';$p[]=$u;}
    elseif($op==='favorites'){$w[]='EXISTS(SELECT 1 FROM favorites f WHERE f.listing_id=l.id AND f.user_id=?)';$p[]=$u;}
    else{
        $w[]="l.status='available'";
        foreach(['city','category'] as $k)if(($v=field($d,$k,80,false))!==''){$w[]="l.$k=?";$p[]=$v;}
        if(($v=field($d,'q',120,false))!==''){$w[]='(LOCATE(?,l.title)>0 OR LOCATE(?,l.description)>0)';array_push($p,$v,$v);}
        if(($d['max']??'')!==''){$w[]='l.price<=?';$p[]=price($d['max']);}
    }
    if(!empty($d['before'])){$w[]='l.id<?';$p[]=id($d['before']);}
    $rows=sql(selection().'WHERE '.implode(' AND ',$w).' ORDER BY l.id DESC LIMIT 31',$p)->fetchAll();$more=count($rows)>30;if($more)array_pop($rows);
    foreach($rows as &$r)unset($r['video_file'],$r['extras'],$r['description'],$r['request_id']);return ['items'=>$rows,'more'=>$more];
}
function choice(array $d,string $k,array $choices,?string $old): string {
    $v=field($d,$k,64);if(!isset($choices[$v])&&$v!==$old)reject(422,"Choix invalide : $k.");return $v;
}
function imageFile(array $entry,int $max): string {
    $data=$entry['data']??'';if(!is_string($data)||strlen($data)>4*ceil($max/3))reject(422,'Photo trop volumineuse.');
    $bytes=base64_decode($data,true);$info=$bytes?@getimagesizefromstring($bytes):false;
    if(!$info||strlen($bytes)>$max||$info[2]!==IMAGETYPE_JPEG||$info[0]*$info[1]>12000000)reject(422,'Photo JPEG invalide.');
    $img=@imagecreatefromstring($bytes);if(!$img)reject(422,'Photo illisible.');
    $name=bin2hex(random_bytes(20)).'.jpg';
    if(!imagejpeg($img,PHOTO_DIR.'/'.$name,88)){@unlink(PHOTO_DIR.'/'.$name);reject(500,'Écriture de la photo impossible.');}
    return $name;
}
function publish(array $d): array {
    global $rules;$u=me();$new=[];$removed=[];
    $newVideo = null;
    $oldVideo = null;
    try{
        $id=transaction(function()use($d,$rules,$u,&$new,&$removed,&$newVideo,&$oldVideo){
            // Serialize creation per seller so a network retry cannot duplicate a listing.
            one('SELECT id FROM users WHERE id=? FOR UPDATE',[$u]);
            $id=empty($d['id'])?0:id($d['id']);
            $request=$id?'':uuid($d,'request_id');
            if(!$id&&($prior=one('SELECT id FROM listings WHERE seller_id=? AND request_id=?',[$u,$request])))return (int)$prior['id'];
            $old=$id?one("SELECT * FROM listings WHERE id=? AND seller_id=? AND status<>'deleted' FOR UPDATE",[$id,$u]):null;
            if($id&&!$old)reject(404,'Annonce introuvable.');
            if($id&&(int)$old['revision']!==($d['revision']??null))reject(409,'Annonce modifiée ailleurs. Rouvrez-la.');
            $cat=choice($d,'category',$rules['categories'],$old['category']??null);$extras=[];
            foreach($rules['fields'][$cat]??[] as $k=>$spec){
                $v=field(is_array($d['extras']??null)?$d['extras']:[],$k,100,$spec['required']??false);
                if($v!==''&&$spec['type']==='number'&&!ctype_digit($v))reject(422,$spec['label'].' : nombre attendu.');
                if($v!=='')$extras[$k]=$v;
            }
            $fields=[field($d,'title',$rules['title_max']),price($d['price']??null),$cat,choice($d,'item_condition',$rules['conditions'],$old['item_condition']??null),field($d,'city',80),field($d,'description',$rules['description_max']),json_encode((object)$extras),!empty($d['negotiable'])?1:0,choice($d,'handoff',$rules['handoffs'],$old['handoff']??null)];
            $existing=$id?array_column(sql('SELECT id,filename FROM listing_photos WHERE listing_id=?',[$id])->fetchAll(),'filename','id'):[];
            $photos=$d['photos']??null;
            if(!is_array($photos)||!array_is_list($photos)||count($photos)<$rules['min_photos'])reject(422,'Ajoutez les photos requises.');
            if(count($photos)>$rules['max_photos']&&(count($photos)>count($existing)||count(array_filter($photos,fn($p)=>!isset($p['id'])))))reject(422,'Limite de photos dépassée.');
            if(!$id){
                sql('INSERT INTO listings(title,price,category,item_condition,city,description,extras,negotiable,handoff,seller_id,request_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[...$fields,$u,$request]);$id=(int)db()->lastInsertId();
            }else sql('UPDATE listings SET title=?,price=?,category=?,item_condition=?,city=?,description=?,extras=?,negotiable=?,handoff=?,revision=revision+1 WHERE id=?',[...$fields,$id]);
            // Omission preserves the current clip (including older clients). Null removes it.
            if (array_key_exists('video', $d)) {
                $newVideo = $d['video'] === null ? null : saveVideo($d['video'], $rules['video_bytes']);
                $oldVideo = $old['video_file'] ?? null;
                sql('UPDATE listings SET video_file=? WHERE id=?', [$newVideo, $id]);
            }
            foreach($photos as $i=>$photo){
                if(!is_array($photo))reject(422,'Photo invalide.');
                if(isset($photo['id'])){
                    $pid=id($photo['id']);if(!isset($existing[$pid]))reject(422,'Photo inconnue ou en double.');
                    sql('UPDATE listing_photos SET position=? WHERE id=?',[$i,$pid]);unset($existing[$pid]);
                }else{
                    $name=imageFile($photo,$rules['photo_bytes']);$new[]=$name;
                    sql('INSERT INTO listing_photos(listing_id,filename,position) VALUES(?,?,?)',[$id,$name,$i]);
                }
            }
            foreach($existing as $pid=>$file){sql('DELETE FROM listing_photos WHERE id=?',[$pid]);$removed[]=$file;}
            return $id;
        });
    }catch(Throwable $e){if($newVideo) @unlink(VIDEO_DIR.'/'.$newVideo);foreach($new as $f)@unlink(PHOTO_DIR.'/'.$f);throw $e;}
    if ($oldVideo) @unlink(VIDEO_DIR.'/'.$oldVideo);
    foreach($removed as $f)@unlink(PHOTO_DIR.'/'.$f);return detail($id);
}
function changeListing(string $op,array $d): array {
    $u=me();$id=id($d['id']??0);
    $removedVideo = transaction(function()use($u,$id,$op,$d){
        $l=one("SELECT seller_id,video_file FROM listings WHERE id=? AND status<>'deleted' FOR UPDATE",[$id]);if(!$l)reject(404,'Annonce introuvable.');
        if($op==='favorite'){
            if(!empty($d['saved']))sql('INSERT INTO favorites VALUES(?,?) ON DUPLICATE KEY UPDATE user_id=user_id',[$u,$id]);
            else sql('DELETE FROM favorites WHERE user_id=? AND listing_id=?',[$u,$id]);
        }else{
            if((int)$l['seller_id']!==$u)reject(403,'Action réservée au vendeur.');
            if ($op === 'delete') sql('UPDATE listings SET video_file=NULL WHERE id=?', [$id]);
            sql('UPDATE listings SET status=?,revision=revision+1 WHERE id=?',[$op==='sold'?'sold':'deleted',$id]);
        }
        return $op === 'delete' ? $l['video_file'] : null;
    });
    if ($removedVideo) @unlink(VIDEO_DIR.'/'.$removedVideo);
    return [];
}
