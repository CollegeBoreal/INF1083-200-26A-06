package ca.marchelocal.app;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import android.security.keystore.*;
import android.util.Base64;
import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.*;
import java.security.KeyStore;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

public class ChatService extends FirebaseMessagingService {
    private static volatile String visible = "";
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("marchelocal",Context.MODE_PRIVATE);}
    public static void setVisible(String thread){visible=thread;}
    public static void register(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("messages","Messagerie",NotificationManager.IMPORTANCE_HIGH));
        if(!FirebaseApp.getApps(c).isEmpty())FirebaseMessaging.getInstance().getToken().addOnSuccessListener(t->prefs(c).edit().putString("fcm",t).apply());
    }
    public static String device(Context c){return prefs(c).getString("fcm","");}
    @Override public void onNewToken(String token){prefs(this).edit().putString("fcm",token).apply();}
    @Override public void onMessageReceived(RemoteMessage m){
        String listing=m.getData().get("listing"),buyer=m.getData().get("buyer"),key=listing+"-"+buyer;
        if(listing==null || buyer==null || visible.equals(key) || m.getNotification()==null)return;
        if(Build.VERSION.SDK_INT>=33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED)return;
        Intent i=getPackageManager().getLaunchIntentForPackage(getPackageName());if(i==null)return;
        i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        i.putExtra("listing",listing).putExtra("buyer",buyer).putExtra("recipient",m.getData().get("recipient"));
        PendingIntent tap=PendingIntent.getActivity(this,key.hashCode(),i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n=new Notification.Builder(this,"messages").setSmallIcon(android.R.drawable.ic_dialog_email)
            .setContentTitle(m.getNotification().getTitle()).setContentText(m.getNotification().getBody())
            .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(tap).setAutoCancel(true).build();
        getSystemService(NotificationManager.class).notify(key.hashCode(),n);
    }
    private static SecretKey key() throws Exception {
        KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
        String alias="ml_session";
        if(!ks.containsAlias(alias)){
            KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
            gen.init(new KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());gen.generateKey();
        }
        return (SecretKey)ks.getKey(alias,null);
    }
    public static void save(Context c,String value) throws Exception {
        if(value.isEmpty()){prefs(c).edit().remove("session").commit();return;}
        Cipher x=Cipher.getInstance("AES/GCM/NoPadding");x.init(Cipher.ENCRYPT_MODE,key());
        prefs(c).edit().putString("session",Base64.encodeToString(x.getIV(),2)+"."+Base64.encodeToString(x.doFinal(value.getBytes("UTF-8")),2)).commit();
    }
    public static String read(Context c){
        String data=prefs(c).getString("session","");if(data.isEmpty())return "";
        try{
            String[] parts=data.split("\\.",2);Cipher x=Cipher.getInstance("AES/GCM/NoPadding");
            x.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(parts[0],0)));
            return new String(x.doFinal(Base64.decode(parts[1],0)),"UTF-8");
        }catch(Exception e){prefs(c).edit().remove("session").apply();return "";}
    }
}
