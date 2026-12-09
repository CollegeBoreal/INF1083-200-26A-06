<?php
function remotePost(string $url,array $headers,string $body): array {
    $c=curl_init($url);curl_setopt_array($c,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$body,CURLOPT_HTTPHEADER=>$headers,CURLOPT_CONNECTTIMEOUT=>3,CURLOPT_TIMEOUT=>6]);
    $r=curl_exec($c);$s=curl_getinfo($c,CURLINFO_RESPONSE_CODE);if($s<200||$s>=300||!$r)throw new RuntimeException("Notification HTTP $s");return json_decode($r,true);
}
function pushChat(int $recipient,array $listing,int $buyer,int $sender):void{
    global $config;if(empty($config['firebase_credentials']))return;
    try{
        $token=one('SELECT device_token FROM users WHERE id=?',[$recipient])['device_token']??null;if(!$token)return;
        $key=json_decode(file_get_contents($config['firebase_credentials']),true,512,JSON_THROW_ON_ERROR);
        $url='https://oauth2.googleapis.com/token';$now=time();
        $enc=fn($s)=>rtrim(strtr(base64_encode($s),'+/','-_'),'=');
        $jwt=$enc('{"alg":"RS256","typ":"JWT"}').'.'.$enc(json_encode(['iss'=>$key['client_email'],'scope'=>'https://www.googleapis.com/auth/firebase.messaging','aud'=>$url,'iat'=>$now,'exp'=>$now+3600]));
        if(!openssl_sign($jwt,$sig,$key['private_key'],OPENSSL_ALGO_SHA256))throw new RuntimeException('Signature FCM impossible.');
        $auth=remotePost($url,['Content-Type: application/x-www-form-urlencoded'],http_build_query(['grant_type'=>'urn:ietf:params:oauth:grant-type:jwt-bearer','assertion'=>$jwt.'.'.$enc($sig)]));
        $msg=['token'=>$token,'notification'=>['title'=>'MarchéLocal · '.$listing['title'],'body'=>profile($sender)['name'].' vous a envoyé un message.'],
            'data'=>['listing'=>(string)$listing['id'],'buyer'=>(string)$buyer,'recipient'=>(string)$recipient],
            'android'=>['priority'=>'high','notification'=>['channel_id'=>'messages','tag'=>'ml-'.$listing['id'].'-'.$buyer]]];
        remotePost('https://fcm.googleapis.com/v1/projects/'.rawurlencode($key['project_id']).'/messages:send',['Authorization: Bearer '.$auth['access_token'],'Content-Type: application/json'],json_encode(['message'=>$msg]));
    }catch(Throwable $e){error_log('MarchéLocal FCM : '.$e->getMessage());}
}
