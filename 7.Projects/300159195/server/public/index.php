<?php
declare(strict_types=1);
foreach(['common','video','accounts','listings','chat','push'] as $file)require_once __DIR__.'/../src/'.$file.'.php';
header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
try{
    $rules=require __DIR__.'/../config/marketplace.php';
    $rules += ['video_bytes'=>8388608];
    $op=$_GET['op']??'options';
    $get=in_array($op,['options','me','explore','favorites','mine','listing','photo','video','inbox'],true);
    if(!($op==='video' && $_SERVER['REQUEST_METHOD']==='HEAD') && $_SERVER['REQUEST_METHOD']!==($get?'GET':'POST'))reject(405,'Méthode incorrecte.');
    $d=$_GET;
    if(!$get){
        $max=(int)ceil(($rules['max_photos']*$rules['photo_bytes']+($op==='publish'?$rules['video_bytes']:0))*1.34)+100000;
        if((int)($_SERVER['CONTENT_LENGTH']??0)>$max)reject(413,'Requête trop volumineuse.');
        $raw=file_get_contents('php://input',false,null,0,$max+1);if(strlen($raw)>$max)reject(413,'Requête trop volumineuse.');
        $d=json_decode($raw,true);unset($raw);if(!is_array($d))reject(400,'JSON invalide.');
    }
    if($op==='options')$r=$rules;
    else{
        $cfg=__DIR__.'/../config/local.php';if(!is_file($cfg))reject(503,'Configurez le serveur PHP.');
        $config=require $cfg;
        $db=new PDO($config['dsn'],$config['user'],$config['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
        $db->exec("SET time_zone='+00:00'");
        if($op==='video') streamVideo(id($d['id']??0));
        if($op==='photo'){
            $p=one("SELECT p.filename FROM listing_photos p JOIN listings l ON l.id=p.listing_id WHERE p.id=? AND l.status<>'deleted'",[id($d['id']??0)]);
            if(!$p||!is_file(PHOTO_DIR.'/'.$p['filename']))reject(404,'Photo introuvable.');
            header('Content-Type: image/jpeg');header('Cache-Control: public, max-age=3600');readfile(PHOTO_DIR.'/'.$p['filename']);exit;
        }
        $r=match($op){
          'signup','login','logout','me','profile','forgot','reset','device'=>accounts($op,$d),
          'explore','favorites','mine'=>browse($op,$d),'listing'=>detail(id($d['id']??0)),
          'publish'=>publish($d),'favorite','sold','delete'=>changeListing($op,$d),
          'inbox','thread','send'=>chat($op,$d),default=>throw new ApiError('Action inconnue.',404)
        };
    }
    $out=['ok'=>true,'data'=>$r];
}catch(ApiError $e){http_response_code($e->getCode());$out=['ok'=>false,'error'=>$e->getMessage()];}
catch(Throwable $e){http_response_code(500);error_log($e->getMessage());$out=['ok'=>false,'error'=>'Erreur serveur. Consultez le journal PHP.'];}
header('Content-Type: application/json; charset=utf-8');echo json_encode($out,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
