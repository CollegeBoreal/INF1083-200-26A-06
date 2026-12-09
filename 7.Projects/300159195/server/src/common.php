<?php
declare(strict_types=1);
const PHOTO_DIR=__DIR__.'/../storage/photos';
class ApiError extends RuntimeException {}
function reject(int $code,string $message): never { throw new ApiError($message,$code); }
function db(): PDO {global $db; return $db;}
function sql(string $query,array $params=[]): PDOStatement {
    $s=db()->prepare($query); $s->execute($params); return $s;
}
function one(string $query,array $params=[]): ?array {return sql($query,$params)->fetch()?:null;}
function transaction(callable $fn): mixed {
    db()->beginTransaction();
    try {$r=$fn();db()->commit();return $r;}
    catch(Throwable $e){if(db()->inTransaction())db()->rollBack();throw $e;}
}
function field(array $d,string $name,int $max,bool $needed=true): string {
    $v=$d[$name]??'';if(!is_string($v))reject(422,"Champ invalide : $name.");
    $v=trim($v); if(($needed&&$v==='')||mb_strlen($v)>$max)reject(422,"Vérifiez le champ « $name ».");
    return $v;
}
function id(mixed $v): int {
    $n=filter_var($v,FILTER_VALIDATE_INT,['options'=>['min_range'=>1]]);
    if(!$n)reject(422,'Identifiant invalide.');return $n;
}
function uuid(array $d,string $k): string {
    $v=field($d,$k,36);if(!preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iD',$v))reject(422,'Identifiant de requête invalide.');return $v;
}
function me(bool $required=true): int {
    static $user=null;
    if($user===null){
        $h=$_SERVER['HTTP_AUTHORIZATION']??$_SERVER['REDIRECT_HTTP_AUTHORIZATION']??'';
        $user=0;
        if(preg_match('/^Bearer ([0-9a-f]{64})$/D',$h,$m))
            $user=(int)(one('SELECT id FROM users WHERE token_hash=? AND token_until>UTC_TIMESTAMP()',[hash('sha256',$m[1])])['id']??0);
    }
    if(!$user&&$required)reject(401,'Connectez-vous pour continuer.');return $user;
}
function profile(int $id): array {return one('SELECT id,name,email,city,phone FROM users WHERE id=?',[$id]);}
function rate(string $key,int $maximum,int $period): void {
    $file=sys_get_temp_dir().'/ml-'.hash('sha256',__DIR__.$key.($_SERVER['REMOTE_ADDR']??''));
    $f=fopen($file,'c+');if(!$f||!flock($f,LOCK_EX))reject(503,'Réessayez plus tard.');
    try {
        [$start,$count]=json_decode(stream_get_contents($f),true)?:[time(),0];
        if(time()-$start>=$period){$count=0;$start=time();}
        if($count>=$maximum)reject(429,'Trop de tentatives. Réessayez plus tard.');
        ftruncate($f,0);rewind($f);fwrite($f,json_encode([$start,$count+1]));
    } finally {flock($f,LOCK_UN);fclose($f);}
}
function openSession(int $user): array {
    $t=bin2hex(random_bytes(32));sql('UPDATE users SET token_hash=?,token_until=DATE_ADD(UTC_TIMESTAMP(),INTERVAL 30 DAY),device_token=NULL WHERE id=?',[hash('sha256',$t),$user]);
    return ['token'=>$t,'user'=>profile($user)];
}
function passwordValue(array $d): string {
    $v=$d['password']??'';if(!is_string($v)||strlen($v)<8||strlen($v)>72||str_contains($v,"\0"))reject(422,'Mot de passe requis, de 8 à 72 octets.');
    return password_hash($v,PASSWORD_DEFAULT);
}
function emailValue(array $d): string {
    $v=strtolower(field($d,'email',254));if(!filter_var($v,FILTER_VALIDATE_EMAIL))reject(422,'Courriel invalide.');return $v;
}
