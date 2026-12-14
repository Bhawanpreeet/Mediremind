package com.mediremind;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.Time;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ApiController {
 private final JdbcTemplate db;
 private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
 public ApiController(JdbcTemplate db) { this.db = db; }

 // Registration/login are a teaching/demo baseline. Add JWT or server sessions before deployment.
 @PostMapping("/auth/register")
 public Map<String,Object> register(@RequestBody Map<String,String> b) {
  String name=req(b,"name"), email=req(b,"email").toLowerCase(), password=req(b,"password");
  if(password.length()<8) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Password must contain at least 8 characters");
  try {
   db.update("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)",name,email,encoder.encode(password));
   long id=db.queryForObject("SELECT id FROM users WHERE email=?",Long.class,email);
   db.update("INSERT INTO profiles(user_id) VALUES(?)",id);
   db.update("INSERT INTO user_settings(user_id) VALUES(?)",id);
   return Map.of("id",id,"name",name,"email",email);
  } catch(Exception e) { throw new ResponseStatusException(HttpStatus.CONFLICT,"Email may already be registered"); }
 }
 @PostMapping("/auth/login")
 public Map<String,Object> login(@RequestBody Map<String,String> b) {
  String email=req(b,"email").toLowerCase(), password=req(b,"password");
  var rows=db.queryForList("SELECT id,name,email,password_hash FROM users WHERE email=?",email);
  if(rows.isEmpty() || !encoder.matches(password,(String)rows.get(0).get("password_hash")))
   throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");
  var u=rows.get(0); return Map.of("id",u.get("id"),"name",u.get("name"),"email",u.get("email"));
 }

 // For this classroom starter, userId is passed explicitly. Replace with authenticated identity/JWT in production.
 @GetMapping("/medicines")
 public List<Map<String,Object>> medicines(@RequestParam long userId) {
  return db.queryForList("SELECT id,user_id AS userId,name,dosage,stock,threshold,frequency,food,notes,colour,price,times_json AS times FROM medicines WHERE user_id=? ORDER BY id DESC",userId);
 }
 @PostMapping("/medicines")
 public Map<String,Object> addMedicine(@RequestParam long userId,@RequestBody Map<String,Object> b) {
  String name=String.valueOf(b.getOrDefault("name","")).trim();
  if(name.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Medicine name is required");
  String times=jsonTimes(b.get("times"));
  db.update("INSERT INTO medicines(user_id,name,dosage,stock,threshold,frequency,food,notes,colour,price,times_json) VALUES(?,?,?,?,?,?,?,?,?,?,CAST(? AS JSON))",
   userId,name,String.valueOf(b.getOrDefault("dosage","")),num(b,"stock",0),num(b,"threshold",12),
   String.valueOf(b.getOrDefault("frequency","Daily")),String.valueOf(b.getOrDefault("food","As directed")),
   String.valueOf(b.getOrDefault("notes","")),String.valueOf(b.getOrDefault("colour","blue")),
   new BigDecimal(String.valueOf(b.getOrDefault("price","120"))),times);
  Long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
  return Map.of("id",id,"message","Medicine created");
 }
 @PutMapping("/medicines/{id}")
 public Map<String,Object> updateMedicine(@PathVariable long id,@RequestParam long userId,@RequestBody Map<String,Object> b) {
  int n=db.update("UPDATE medicines SET name=?,dosage=?,stock=?,threshold=?,frequency=?,food=?,notes=?,colour=?,price=?,times_json=CAST(? AS JSON) WHERE id=? AND user_id=?",
   String.valueOf(b.getOrDefault("name","")),String.valueOf(b.getOrDefault("dosage","")),num(b,"stock",0),num(b,"threshold",12),
   String.valueOf(b.getOrDefault("frequency","Daily")),String.valueOf(b.getOrDefault("food","As directed")),
   String.valueOf(b.getOrDefault("notes","")),String.valueOf(b.getOrDefault("colour","blue")),
   new BigDecimal(String.valueOf(b.getOrDefault("price","120"))),jsonTimes(b.get("times")),id,userId);
  if(n==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Medicine not found");
  return Map.of("message","Medicine updated");
 }
 @DeleteMapping("/medicines/{id}")
 public Map<String,String> deleteMedicine(@PathVariable long id,@RequestParam long userId) {
  int n=db.update("DELETE FROM medicines WHERE id=? AND user_id=?",id,userId);
  if(n==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Medicine not found");
  return Map.of("message","Medicine deleted");
 }

 @GetMapping("/profile")
 public Map<String,Object> profile(@RequestParam long userId) {
  var rows=db.queryForList("SELECT u.id,u.name,u.email,p.phone,p.dob,p.emergency,p.time_format AS timeFormat FROM users u LEFT JOIN profiles p ON p.user_id=u.id WHERE u.id=?",userId);
  if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found");
  return rows.get(0);
 }
 @PutMapping("/profile")
 public Map<String,String> updateProfile(@RequestParam long userId,@RequestBody Map<String,String> b) {
  db.update("UPDATE users SET name=?,email=? WHERE id=?",b.get("name"),b.get("email"),userId);
  db.update("UPDATE profiles SET phone=?,dob=?,emergency=?,time_format=? WHERE user_id=?",
   blankNull(b.get("phone")),blankNull(b.get("dob")),blankNull(b.get("emergency")),b.getOrDefault("timeFormat","12"),userId);
  return Map.of("message","Profile saved");
 }

 @GetMapping("/settings")
 public Map<String,Object> settings(@RequestParam long userId) {
  var rows=db.queryForList("SELECT in_page AS inPage,low_stock AS lowStock,compact,reduced_motion AS reducedMotion FROM user_settings WHERE user_id=?",userId);
  if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Settings not found");
  return rows.get(0);
 }
 @PutMapping("/settings")
 public Map<String,String> updateSettings(@RequestParam long userId,@RequestBody Map<String,Object> b) {
  int n=db.update("UPDATE user_settings SET in_page=?,low_stock=?,compact=?,reduced_motion=? WHERE user_id=?",
   bool(b,"inPage",true),bool(b,"lowStock",true),bool(b,"compact",false),bool(b,"reducedMotion",false),userId);
  if(n==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Settings not found");
  return Map.of("message","Settings saved");
 }

 @GetMapping("/doses")
 public List<Map<String,Object>> doses(@RequestParam long userId) {
  return db.queryForList("SELECT id,medicine_id AS medicineId,medicine_name AS name,dosage,dose_date AS date,dose_time AS time,status FROM dose_history WHERE user_id=? ORDER BY dose_date DESC,dose_time DESC",userId);
 }
 @PostMapping("/doses")
 @Transactional
 public Map<String,String> logDose(@RequestParam long userId,@RequestBody Map<String,Object> b) {
  long medId=Long.parseLong(String.valueOf(b.get("medicineId")));
  var m=db.queryForList("SELECT name,dosage FROM medicines WHERE id=? AND user_id=?",medId,userId);
  if(m.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Medicine not found");
  String status=String.valueOf(b.getOrDefault("status","taken"));
  if(!Set.of("taken","missed","skipped").contains(status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid dose status");
  LocalDate date=LocalDate.parse(String.valueOf(b.getOrDefault("date",LocalDate.now().toString())));
  LocalTime time=LocalTime.parse(String.valueOf(b.get("time")));
  var old=db.queryForList("SELECT id,status FROM dose_history WHERE user_id=? AND medicine_id=? AND dose_date=? AND dose_time=? ORDER BY id DESC LIMIT 1",userId,medId,Date.valueOf(date),Time.valueOf(time));
  if(old.isEmpty()) {
   db.update("INSERT INTO dose_history(user_id,medicine_id,medicine_name,dosage,dose_date,dose_time,status) VALUES(?,?,?,?,?,?,?)",
    userId,medId,m.get(0).get("name"),m.get(0).get("dosage"),Date.valueOf(date),Time.valueOf(time),status);
   if("taken".equals(status)) db.update("UPDATE medicines SET stock=GREATEST(stock-1,0) WHERE id=? AND user_id=?",medId,userId);
  } else {
   String previous=String.valueOf(old.get(0).get("status"));
   db.update("UPDATE dose_history SET status=?,medicine_name=?,dosage=? WHERE id=? AND user_id=?",status,m.get(0).get("name"),m.get(0).get("dosage"),old.get(0).get("id"),userId);
   if(!"taken".equals(previous) && "taken".equals(status)) db.update("UPDATE medicines SET stock=GREATEST(stock-1,0) WHERE id=? AND user_id=?",medId,userId);
   if("taken".equals(previous) && !"taken".equals(status)) db.update("UPDATE medicines SET stock=stock+1 WHERE id=? AND user_id=?",medId,userId);
  }
  return Map.of("message","Dose recorded");
 }

 @GetMapping("/orders")
 public List<Map<String,Object>> orders(@RequestParam long userId) {
  return db.queryForList("SELECT id,pharmacy,delivery_slot AS deliverySlot,address,pincode,status,total,created_at AS createdAt FROM refill_orders WHERE user_id=? ORDER BY id DESC",userId);
 }
 @PostMapping("/orders")
 @Transactional
 public Map<String,Object> placeOrder(@RequestParam long userId,@RequestBody Map<String,Object> b) {
  List<Map<String,Object>> items=(List<Map<String,Object>>)b.get("items");
  if(items==null || items.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Order must contain items");
  BigDecimal total=BigDecimal.ZERO;
  for(var item:items) {
   long mid=Long.parseLong(String.valueOf(item.get("medicineId"))); int qty=Integer.parseInt(String.valueOf(item.get("qty")));
   if(qty<1 || qty>20) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Quantity must be 1–20");
   var price=db.queryForList("SELECT price FROM medicines WHERE id=? AND user_id=?",mid,userId);
   if(price.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid medicine in basket");
   total=total.add(((BigDecimal)price.get(0).get("price")).multiply(BigDecimal.valueOf(qty)));
  }
  total=total.add(new BigDecimal("40.00"));
  db.update("INSERT INTO refill_orders(user_id,pharmacy,delivery_slot,address,pincode,total,status) VALUES(?,?,?,?,?,?,?)",
   userId,String.valueOf(b.getOrDefault("pharmacy","Partner pharmacy")),String.valueOf(b.getOrDefault("deliverySlot","")),
   String.valueOf(b.getOrDefault("address","")),String.valueOf(b.getOrDefault("pincode","")),total,"PENDING");
  Long orderId=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
  for(var item:items) {
   long mid=Long.parseLong(String.valueOf(item.get("medicineId"))); int qty=Integer.parseInt(String.valueOf(item.get("qty")));
   var med=db.queryForList("SELECT name,price FROM medicines WHERE id=? AND user_id=?",mid,userId).get(0);
   db.update("INSERT INTO refill_order_items(order_id,medicine_id,medicine_name,quantity,unit_price) VALUES(?,?,?,?,?)",
    orderId,mid,med.get("name"),qty,med.get("price"));
  }
  return Map.of("orderId",orderId,"status","PENDING","total",total,"message","Order request saved. It is not yet sent to a pharmacy.");
 }

 private static boolean bool(Map<String,Object> b,String k,boolean def) {
  Object value=b.get(k); return value==null?def:Boolean.parseBoolean(String.valueOf(value));
 }
 private static String req(Map<String,String> b,String k) {
  String v=b.get(k); if(v==null || v.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,k+" is required"); return v.trim();
 }
 private static int num(Map<String,Object> b,String k,int def) { return b.get(k)==null?def:Integer.parseInt(String.valueOf(b.get(k))); }
 private static String jsonTimes(Object o) {
  if(o instanceof List<?> l) return l.stream().map(x->"\""+String.valueOf(x).replace("\"","")+"\"").reduce("[",(a,x)->a.equals("[")?a+x:a+","+x)+"]";
  if(o instanceof String s && s.startsWith("[")) return s;
  return "[\"09:00\"]";
 }
 private static Object blankNull(String s) { return s==null || s.isBlank()?null:s; }
}
