<?php
function phoneValue(array $d): ?string {
    $value = field($d, 'phone', 32, false);
    if ($value === '') return null;
    $number = preg_replace('/[\s().-]+/', '', $value);
    if (!preg_match('/^\+?[0-9]{7,15}$/D', $number)) reject(422, 'Numéro de téléphone invalide (7 à 15 chiffres).');
    return $number;
}
function accounts(string $op,array $d): array {
    global $config;
    switch($op){
    case 'signup':
        rate($op,25,3600);
        return transaction(function()use($d){
            try{sql('INSERT INTO users(name,email,city,phone,password_hash) VALUES(?,?,?,?,?)',[field($d,'name',60),emailValue($d),field($d,'city',80),phoneValue($d),passwordValue($d)]);}
            catch(PDOException $e){if(($e->errorInfo[1]??0)===1062)reject(409,'Ce courriel est déjà utilisé.');throw $e;}
            return openSession((int)db()->lastInsertId());
        });
    case 'login':
        rate($op,40,600);$u=one('SELECT id,password_hash FROM users WHERE email=?',[emailValue($d)]);
        if(!$u||!is_string($d['password']??null)||!password_verify($d['password'],$u['password_hash']))reject(401,'Courriel ou mot de passe incorrect.');
        return openSession((int)$u['id']);
    case 'me': return profile(me());
    case 'logout': sql('UPDATE users SET token_hash=NULL,device_token=NULL WHERE id=?',[me()]);return [];
    case 'profile':
        $u = me();
        $hasPhone = array_key_exists('phone', $d);
        sql('UPDATE users SET name=?,city=?,phone=IF(?,?,phone) WHERE id=?',
            [field($d,'name',60), field($d,'city',80), (int)$hasPhone, $hasPhone ? phoneValue($d) : null, $u]);
        return profile($u);
    case 'device':
        $u=me();$t=field($d,'token',700,false);
        transaction(function()use($u,$t){if($t!=='')sql('UPDATE users SET device_token=NULL WHERE device_token=? AND id<>?',[$t,$u]);sql('UPDATE users SET device_token=? WHERE id=?',[$t?:null,$u]);});return [];
    case 'forgot':
        rate($op,8,900);$mail=emailValue($d);
        if(!filter_var($config['mail_from'],FILTER_VALIDATE_EMAIL))reject(503,'Le service de courriel doit être configuré.');
        if($u=one('SELECT id FROM users WHERE email=?',[$mail])){
            $code=strtoupper(bin2hex(random_bytes(6)));
            sql('UPDATE users SET reset_hash=?,reset_until=DATE_ADD(UTC_TIMESTAMP(),INTERVAL 15 MINUTE) WHERE id=?',[hash('sha256',$code),$u['id']]);
            if(!mail($mail,'MarcheLocal - code de reinitialisation',"Votre code : $code\nDurée : 15 minutes.",'From: '.$config['mail_from']))error_log('Courriel de réinitialisation refusé.');
        }return [];
    case 'reset':
        rate($op,15,900);
        $s=sql('UPDATE users SET password_hash=?,token_hash=NULL,device_token=NULL,reset_hash=NULL,reset_until=NULL WHERE email=? AND reset_hash=? AND reset_until>UTC_TIMESTAMP()',[passwordValue($d),emailValue($d),hash('sha256',strtoupper(field($d,'code',32)))]);
        if(!$s->rowCount())reject(422,'Code invalide ou expiré.');return [];
    }
    reject(404,'Action inconnue.');
}
