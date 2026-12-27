extends Camera3D
var focus := Vector3(-60,0,8)
var angle := 0.85
var pitch := 0.58
var radius := 163.0
var sites := [Vector3(-60,0,8), Vector3(401,0,37),Vector3(356,0,-405),Vector3(-88,0,370),Vector3.ZERO]

func _ready():
 var env := Environment.new()
 env.background_mode = Environment.BG_COLOR
 env.background_color = Color("b6d9eb")
 env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color = Color.WHITE
 env.ambient_light_energy = 0.65
 environment = env

func _input(e):
 if e is InputEventMouseMotion and Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
  angle -= e.relative.x*0.005
  pitch = clampf(pitch+e.relative.y*0.005,0.09,1.57)
 if e is InputEventMouseButton and e.pressed:
  if e.button_index == MOUSE_BUTTON_WHEEL_UP: radius *= 0.83
  if e.button_index == MOUSE_BUTTON_WHEEL_DOWN: radius *= 1.2
 if e is InputEventMagnifyGesture: radius /= e.factor
 if e is InputEventKey and e.pressed and e.keycode >= KEY_1 and e.keycode <= KEY_5:
  focus = sites[e.keycode-KEY_1]
  radius = 1800 if e.keycode==KEY_5 else 160
  angle = 0 if e.keycode==KEY_5 else 0.85
  pitch = 1.57 if e.keycode==KEY_5 else 0.58

func _process(delta):
 radius = clampf(radius,6,2600)
 var v := Vector3(float(Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_A)),0,float(Input.is_key_pressed(KEY_S))-float(Input.is_key_pressed(KEY_W)))
 focus += v.rotated(Vector3.UP,angle)*delta*maxf(15,radius*.65)
 focus = focus.clamp(Vector3(-995,0,-995),Vector3(995,0,995))
 position = focus + Vector3(0,sin(pitch),cos(pitch)).rotated(Vector3.UP,angle)*radius
 near = maxf(0.1,radius*.01)
 look_at(focus)
