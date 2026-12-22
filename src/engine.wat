;; The Locked Rooms: puzzle engine.
;;
;; This module is the only authority on game rules. It owns the prerequisite
;; masks, the accepted answers, the solved bits, attempts and hint levels.
;; JavaScript renders the story and passes answers in as text.
;;
;; Scenarios: 0 = manor, 1 = starship, 2 = night train.
;;
;; Memory map
;;      0  puzzle count per scenario          3 x i32
;;     64  prerequisite masks                 [scenario * 64 + puzzle * 4]
;;    256  mutable state, 128 bytes each      [scenario * 128]
;;           +0   solved bit mask             i32
;;           +16  hint level per puzzle       16 x u8
;;           +32  attempts per puzzle         16 x i32
;;   1024  accepted answers, 64 bytes each    [(scenario * 16 + puzzle) * 64]
;;   4096  answer input buffer                64 bytes
(module
  (memory (export "memory") 1)

  ;; ---- Static tables -------------------------------------------------------

  (data (i32.const 0) "\09\00\00\00" "\08\00\00\00" "\08\00\00\00")

  ;; Manor prerequisites
  (data (i32.const 64)
    "\00\00\00\00"   ;; 0 bells
    "\01\00\00\00"   ;; 1 seating      needs bells
    "\02\00\00\00"   ;; 2 cabinet      needs seating
    "\04\00\00\00"   ;; 3 lemon        needs cabinet
    "\08\00\00\00"   ;; 4 orrery       needs lemon
    "\10\00\00\00"   ;; 5 writingbox   needs orrery
    "\02\00\00\00"   ;; 6 alibis       needs seating
    "\60\00\00\00"   ;; 7 ferncase     needs writingbox + alibis
    "\80\00\00\00")  ;; 8 truth        needs ferncase

  ;; Starship prerequisites
  (data (i32.const 128)
    "\00\00\00\00"   ;; 0 coldstart
    "\01\00\00\00"   ;; 1 pods         needs coldstart
    "\02\00\00\00"   ;; 2 garden       needs pods
    "\04\00\00\00"   ;; 3 splice       needs garden
    "\08\00\00\00"   ;; 4 signal       needs splice
    "\08\00\00\00"   ;; 5 course       needs splice
    "\10\00\00\00"   ;; 6 lullaby      needs signal
    "\60\00\00\00")  ;; 7 departure    needs course + lullaby

  ;; Night train prerequisites
  (data (i32.const 192)
    "\00\00\00\00"   ;; 0 cocktail
    "\01\00\00\00"   ;; 1 luggage      needs cocktail
    "\01\00\00\00"   ;; 2 clock        needs cocktail
    "\04\00\00\00"   ;; 3 menu         needs clock
    "\08\00\00\00"   ;; 4 lantern      needs menu
    "\12\00\00\00"   ;; 5 nightingale  needs luggage + lantern
    "\20\00\00\00"   ;; 6 impostor     needs nightingale
    "\40\00\00\00")  ;; 7 levers       needs impostor

  ;; Manor answers: 1024 + puzzle * 64
  (data (i32.const 1024) "blue,conservatory,dining,music")
  (data (i32.const 1088) "honoria,colonel,cecily,edmund,julian,odette")
  (data (i32.const 1152) "c,a,b,b,a,g,e")
  (data (i32.const 1216) "blank-sheet,spirit-lamp")
  (data (i32.const 1280) "virgo,taurus,libra,aquarius,aries")
  (data (i32.const 1344) "homes")
  (data (i32.const 1408) "conservatory,motor,roof,library,blue,music")
  (data (i32.const 1472) "snowdrop,rosemary,hyacinth,bluebell")
  (data (i32.const 1536) "honoria,crane,paste,valuer")

  ;; Starship answers: 2048 + puzzle * 64
  (data (i32.const 2048) "6,3,2,3,0")
  (data (i32.const 2112) "imara,pell,juno,dov,suri")
  (data (i32.const 2176) "violet,amber,rose,blue")
  (data (i32.const 2240) "coupler,foil,resin")
  (data (i32.const 2304) "cradle")
  (data (i32.const 2368) "lamplighter,thistle,saltglass,harbour")
  (data (i32.const 2432) "gold,rose,green,blue")
  (data (i32.const 2496) "lullaby,lamps,antenna,sail,anchor,thrusters")

  ;; Night train answers: 3072 + puzzle * 64
  (data (i32.const 3072) "grenadine,cacao,curacao,cognac")
  (data (i32.const 3136) "coralie,livia,theo,roth,valcour")
  (data (i32.const 3200) "11,24")
  (data (i32.const 3264) "linen")
  (data (i32.const 3328) "blue-glass,lantern,plan")
  (data (i32.const 3392) "right,left,low,jade")
  (data (i32.const 3456) "roth,watch,crocodile,telegram")
  (data (i32.const 3520) "1,0,1,1,1,0,0")

  ;; ---- Address helpers -----------------------------------------------------

  (func $state (param $s i32) (result i32)
    (i32.add (i32.const 256) (i32.mul (local.get $s) (i32.const 128))))

  (func $slot (param $s i32) (param $p i32) (result i32)
    (i32.add
      (i32.const 1024)
      (i32.mul
        (i32.add (i32.mul (local.get $s) (i32.const 16)) (local.get $p))
        (i32.const 64))))

  (func $attempt_addr (param $s i32) (param $p i32) (result i32)
    (i32.add
      (i32.add (call $state (local.get $s)) (i32.const 32))
      (i32.shl (local.get $p) (i32.const 2))))

  (func $hint_addr (param $s i32) (param $p i32) (result i32)
    (i32.add
      (i32.add (call $state (local.get $s)) (i32.const 16))
      (local.get $p)))

  ;; ---- Queries -------------------------------------------------------------

  (func $input_ptr (export "input_ptr") (result i32) (i32.const 4096))
  (func (export "input_capacity") (result i32) (i32.const 63))

  (func $puzzle_count (export "puzzle_count") (param $s i32) (result i32)
    (if (i32.ge_u (local.get $s) (i32.const 3))
      (then (return (i32.const 0))))
    (i32.load (i32.shl (local.get $s) (i32.const 2))))

  ;; Unsigned comparison also rejects negative indices.
  (func $valid (param $s i32) (param $p i32) (result i32)
    (i32.lt_u (local.get $p) (call $puzzle_count (local.get $s))))

  (func $prereq (export "prereq") (param $s i32) (param $p i32) (result i32)
    (if (i32.eqz (call $valid (local.get $s) (local.get $p)))
      (then (return (i32.const -1))))
    (i32.load
      (i32.add
        (i32.add (i32.const 64) (i32.mul (local.get $s) (i32.const 64)))
        (i32.shl (local.get $p) (i32.const 2)))))

  (func $solved_mask (export "solved_mask") (param $s i32) (result i32)
    (if (i32.ge_u (local.get $s) (i32.const 3))
      (then (return (i32.const 0))))
    (i32.load (call $state (local.get $s))))

  ;; 1 when every bit of $mask is solved. Gates locations, evidence and topics.
  (func $has_all (export "has_all") (param $s i32) (param $mask i32) (result i32)
    (i32.eq
      (i32.and (call $solved_mask (local.get $s)) (local.get $mask))
      (local.get $mask)))

  (func $is_solved (export "is_solved") (param $s i32) (param $p i32) (result i32)
    (if (i32.eqz (call $valid (local.get $s) (local.get $p)))
      (then (return (i32.const 0))))
    (call $has_all (local.get $s) (i32.shl (i32.const 1) (local.get $p))))

  (func $is_unlocked (export "is_unlocked") (param $s i32) (param $p i32) (result i32)
    (if (i32.eqz (call $valid (local.get $s) (local.get $p)))
      (then (return (i32.const 0))))
    (call $has_all
      (local.get $s)
      (call $prereq (local.get $s) (local.get $p))))

  (func $solved_count (export "solved_count") (param $s i32) (result i32)
    (i32.popcnt (call $solved_mask (local.get $s))))

  ;; Whole-number percentage.
  (func (export "progress") (param $s i32) (result i32)
    (local $count i32)
    (local.set $count (call $puzzle_count (local.get $s)))
    (if (i32.eqz (local.get $count))
      (then (return (i32.const 0))))
    (i32.div_u
      (i32.mul (call $solved_count (local.get $s)) (i32.const 100))
      (local.get $count)))

  (func (export "is_complete") (param $s i32) (result i32)
    (local $count i32)
    (local.set $count (call $puzzle_count (local.get $s)))
    (if (i32.eqz (local.get $count))
      (then (return (i32.const 0))))
    (i32.eq (call $solved_count (local.get $s)) (local.get $count)))

  (func $attempts (export "attempts") (param $s i32) (param $p i32) (result i32)
    (if (i32.eqz (call $valid (local.get $s) (local.get $p)))
      (then (return (i32.const 0))))
    (i32.load (call $attempt_addr (local.get $s) (local.get $p))))

  ;; ---- Answers -------------------------------------------------------------

  ;; Exact byte comparison of the input buffer with the stored answer.
  (func $answer_equals (param $s i32) (param $p i32) (param $len i32) (result i32)
    (local $i i32)
    (local $slot i32)
    (if (i32.gt_u (i32.sub (local.get $len) (i32.const 1)) (i32.const 62))
      (then (return (i32.const 0))))
    (local.set $slot (call $slot (local.get $s) (local.get $p)))
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (if (i32.ne
              (i32.load8_u (i32.add (call $input_ptr) (local.get $i)))
              (i32.load8_u (i32.add (local.get $slot) (local.get $i))))
          (then (return (i32.const 0))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $next)))
    ;; The stored answer must end here too.
    (i32.eqz (i32.load8_u (i32.add (local.get $slot) (local.get $len)))))

  ;; Result: -1 invalid, 0 wrong, 1 solved now, 2 locked, 3 already solved.
  (func (export "submit") (param $s i32) (param $p i32) (param $len i32) (result i32)
    (local $addr i32)
    (if (i32.eqz (call $valid (local.get $s) (local.get $p)))
      (then (return (i32.const -1))))
    (if (call $is_solved (local.get $s) (local.get $p))
      (then (return (i32.const 3))))
    (if (i32.eqz (call $is_unlocked (local.get $s) (local.get $p)))
      (then (return (i32.const 2))))
    (local.set $addr (call $attempt_addr (local.get $s) (local.get $p)))
    (i32.store (local.get $addr)
      (i32.add (i32.load (local.get $addr)) (i32.const 1)))
    (if (i32.eqz (call $answer_equals (local.get $s) (local.get $p) (local.get $len)))
      (then (return (i32.const 0))))
    (local.set $addr (call $state (local.get $s)))
    (i32.store (local.get $addr)
      (i32.or
        (i32.load (local.get $addr))
        (i32.shl (i32.const 1) (local.get $p))))
    (i32.const 1))

  ;; Counts comma-separated parts that match the answer position by position.
  ;; Returns -1 until the puzzle is unlocked and has had two attempts, so it
  ;; rewards reasoning before it helps with elimination.
  (func (export "matching_parts") (param $s i32) (param $p i32) (param $len i32) (result i32)
    (local $i i32)
    (local $j i32)
    (local $a i32)
    (local $b i32)
    (local $end_a i32)
    (local $end_b i32)
    (local $ok i32)
    (local $count i32)
    (local $slot i32)
    (if (i32.eqz (call $is_unlocked (local.get $s) (local.get $p)))
      (then (return (i32.const -1))))
    (if (i32.lt_u (call $attempts (local.get $s) (local.get $p)) (i32.const 2))
      (then (return (i32.const -1))))
    (if (i32.gt_u (local.get $len) (i32.const 63))
      (then (return (i32.const -1))))
    (local.set $slot (call $slot (local.get $s) (local.get $p)))
    (loop $part
      (local.set $ok (i32.const 1))
      (block $part_done
        (loop $char
          (local.set $a (i32.const 0))
          (if (i32.lt_u (local.get $i) (local.get $len))
            (then
              (local.set $a
                (i32.load8_u (i32.add (call $input_ptr) (local.get $i))))))
          (local.set $b
            (i32.load8_u (i32.add (local.get $slot) (local.get $j))))
          ;; 44 is a comma
          (local.set $end_a
            (i32.or (i32.eqz (local.get $a)) (i32.eq (local.get $a) (i32.const 44))))
          (local.set $end_b
            (i32.or (i32.eqz (local.get $b)) (i32.eq (local.get $b) (i32.const 44))))
          (br_if $part_done (i32.and (local.get $end_a) (local.get $end_b)))
          (if (i32.ne (local.get $a) (local.get $b))
            (then (local.set $ok (i32.const 0))))
          (if (i32.eqz (local.get $end_a))
            (then (local.set $i (i32.add (local.get $i) (i32.const 1)))))
          (if (i32.eqz (local.get $end_b))
            (then (local.set $j (i32.add (local.get $j) (i32.const 1)))))
          (br $char)))
      (local.set $count (i32.add (local.get $count) (local.get $ok)))
      (if (i32.and
            (i32.eq (local.get $a) (i32.const 44))
            (i32.eq (local.get $b) (i32.const 44)))
        (then
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $part))))
    (local.get $count))

  ;; ---- Hints ---------------------------------------------------------------

  (func $hint_level (export "hint_level") (param $s i32) (param $p i32) (result i32)
    (if (i32.eqz (call $valid (local.get $s) (local.get $p)))
      (then (return (i32.const 0))))
    (i32.load8_u (call $hint_addr (local.get $s) (local.get $p))))

  ;; Reveals the next tier (maximum 3) and returns the level now reached.
  ;; Locked and solved puzzles never spend a hint.
  (func (export "take_hint") (param $s i32) (param $p i32) (result i32)
    (local $level i32)
    (local.set $level (call $hint_level (local.get $s) (local.get $p)))
    (if (i32.eqz (call $is_unlocked (local.get $s) (local.get $p)))
      (then (return (local.get $level))))
    (if (call $is_solved (local.get $s) (local.get $p))
      (then (return (local.get $level))))
    (if (i32.ge_u (local.get $level) (i32.const 3))
      (then (return (local.get $level))))
    (local.set $level (i32.add (local.get $level) (i32.const 1)))
    (i32.store8 (call $hint_addr (local.get $s) (local.get $p)) (local.get $level))
    (local.get $level))

  (func (export "hints_used") (param $s i32) (result i32)
    (local $p i32)
    (local $total i32)
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $p) (call $puzzle_count (local.get $s))))
        (local.set $total
          (i32.add
            (local.get $total)
            (call $hint_level (local.get $s) (local.get $p))))
        (local.set $p (i32.add (local.get $p) (i32.const 1)))
        (br $next)))
    (local.get $total))

  ;; ---- Reset and restore ---------------------------------------------------

  (func $reset (export "reset") (param $s i32)
    (local $offset i32)
    (if (i32.ge_u (local.get $s) (i32.const 3))
      (then (return)))
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $offset) (i32.const 128)))
        (i32.store
          (i32.add (call $state (local.get $s)) (local.get $offset))
          (i32.const 0))
        (local.set $offset (i32.add (local.get $offset) (i32.const 4)))
        (br $next))))

  ;; Restores a saved mask, accepting only bits reachable through solved
  ;; prerequisites. Returns the accepted mask, so a damaged save cannot leave
  ;; a room in an impossible state.
  (func (export "restore_solved") (param $s i32) (param $mask i32) (result i32)
    (local $accepted i32)
    (local $changed i32)
    (local $p i32)
    (local $bit i32)
    (local $need i32)
    (if (i32.ge_u (local.get $s) (i32.const 3))
      (then (return (i32.const 0))))
    (loop $pass
      (local.set $changed (i32.const 0))
      (local.set $p (i32.const 0))
      (block $done
        (loop $next
          (br_if $done (i32.ge_u (local.get $p) (call $puzzle_count (local.get $s))))
          (local.set $bit (i32.shl (i32.const 1) (local.get $p)))
          (local.set $need (call $prereq (local.get $s) (local.get $p)))
          (if (i32.and (local.get $mask) (local.get $bit))
            (then
              (if (i32.eqz (i32.and (local.get $accepted) (local.get $bit)))
                (then
                  (if (i32.eq
                        (i32.and (local.get $accepted) (local.get $need))
                        (local.get $need))
                    (then
                      (local.set $accepted
                        (i32.or (local.get $accepted) (local.get $bit)))
                      (local.set $changed (i32.const 1))))))))
          (local.set $p (i32.add (local.get $p) (i32.const 1)))
          (br $next)))
      (br_if $pass (local.get $changed)))
    (i32.store (call $state (local.get $s)) (local.get $accepted))
    (local.get $accepted))

  ;; Restores counters for one puzzle. Call after restore_solved.
  (func (export "restore_puzzle") (param $s i32) (param $p i32) (param $hints i32) (param $tries i32)
    (if (i32.eqz (call $is_unlocked (local.get $s) (local.get $p)))
      (then (return)))
    (if (i32.gt_u (local.get $hints) (i32.const 3))
      (then (local.set $hints (i32.const 0))))
    (if (i32.lt_s (local.get $tries) (i32.const 0))
      (then (local.set $tries (i32.const 0))))
    (i32.store8 (call $hint_addr (local.get $s) (local.get $p)) (local.get $hints))
    (i32.store (call $attempt_addr (local.get $s) (local.get $p)) (local.get $tries))))
