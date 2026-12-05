<?php
function chat(string $op,array $d):array {
    $u=me();
    if($op==='inbox'){
        $rows=sql("SELECT m.listing_id,m.buyer_id,l.title,l.status,m.body,m.created_at,IF(l.seller_id=?,b.name,s.name) AS other_name,t.unread
            FROM (SELECT m.listing_id,m.buyer_id,MAX(m.id) AS last_id,SUM(m.seen_at IS NULL AND m.sender_id<>?) AS unread
            FROM messages m JOIN listings l ON l.id=m.listing_id WHERE m.buyer_id=? OR l.seller_id=? GROUP BY m.listing_id,m.buyer_id) t
            JOIN messages m ON m.id=t.last_id JOIN listings l ON l.id=m.listing_id
            JOIN users b ON b.id=m.buyer_id JOIN users s ON s.id=l.seller_id ORDER BY m.id DESC",[$u,$u,$u,$u])->fetchAll();
        return ['threads'=>$rows,'unread'=>array_sum(array_column($rows,'unread'))];
    }
    $id=id($d['listing']??0);$buyer=id($d['buyer']??0);
    $l=one('SELECT id,seller_id,title,status FROM listings WHERE id=?',[$id]);
    if(!$l||$buyer===(int)$l['seller_id']||!in_array($u,[$buyer,(int)$l['seller_id']],true))reject(403,'Conversation inaccessible.');
    $exists=one('SELECT id FROM messages WHERE listing_id=? AND buyer_id=? LIMIT 1',[$id,$buyer]);
    if(!$exists&&($u!==$buyer||$l['status']!=='available'))reject(403,'Conversation inaccessible.');
    $other=$u===$buyer?(int)$l['seller_id']:$buyer;
    if($op==='thread'){
        $after=max(0,(int)($d['after']??0));$before=max(0,(int)($d['before']??0));$args=[$id,$buyer];
        $where='';$order='DESC';
        if($after){$where='AND id>?';$args[]=$after;$order='ASC';}
        elseif($before){$where='AND id<?';$args[]=$before;}
        $rows=sql("SELECT id,sender_id,body,created_at FROM messages WHERE listing_id=? AND buyer_id=? $where ORDER BY id $order LIMIT 50",$args)->fetchAll();
        if(!$after)$rows=array_reverse($rows);
        if($rows)sql('UPDATE messages SET seen_at=UTC_TIMESTAMP() WHERE listing_id=? AND buyer_id=? AND sender_id<>? AND seen_at IS NULL AND id<=?',[$id,$buyer,$u,end($rows)['id']]);
        return ['listing'=>$l,'other'=>profile($other)['name'],'messages'=>$rows];
    }
    if($l['status']==='deleted')reject(409,'Annonce retirée.');
    try{sql('INSERT INTO messages(listing_id,buyer_id,sender_id,body,client_id) VALUES(?,?,?,?,?)',[$id,$buyer,$u,field($d,'body',2000),uuid($d,'client_id')]);}
    catch(PDOException $e){if(($e->errorInfo[1]??0)===1062)return [];throw $e;}
    pushChat($other,$l,$buyer,$u);return [];
}
