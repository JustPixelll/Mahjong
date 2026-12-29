// Tiny single-threaded interface to the scoring core. The JavaScript adapter
// validates tile counts and sets before filling the first 32 bytes.
template<class T> void tiny_sort(T *first,T *last){
  for(T *i=first;i<last;i++)for(T *j=i;j>first && *j<j[-1];j--){T v=*j; *j=j[-1];j[-1]=v;}
}
#include "fan_calculator.cpp"
using namespace mahjong;

static uint8_t bytes[208];
extern "C" uint8_t* buffer() {return bytes;}
static tile_t card(int id){return (id/9+1)*16+1+id%9;}
extern "C" int score() {
  calculate_param_t arg{};
  auto &hand=arg.hand_tiles;
  hand.pack_count=bytes[0];
  if(hand.pack_count>4)return -1;
  hand.tile_count=13-3*hand.pack_count;
  arg.win_tile=card(bytes[1]);
  arg.seat_wind=wind_t(bytes[2]);
  arg.prevalent_wind=wind_t(bytes[3]);
  arg.win_flag=bytes[4];
  arg.flower_count=bytes[5];
  for(int j=0;j<hand.tile_count;j++)hand.standing_tiles[j]=card(bytes[6+j]);
  for(int j=0;j<hand.pack_count;j++){
    const uint8_t *p=&bytes[20+j*3];
    hand.fixed_packs[j]=make_pack(p[2],p[0],card(p[1]));
  }
  selected_packs[0]=0;
  fan_table_t fan{};
  int total=calculate_fan(&arg,&fan);
  if(total<0)return total;
  for(int i=1;i<FAN_TABLE_SIZE;i++){
    // The WMO Green Book moves Two Concealed Kongs to #48.
    int id=(i==53)?48:(i>=48&&i<=52)?i+1:i;
    bytes[32+id]=fan[i];
    bytes[115+id]=fan_value<>::table[i];
  }
  for(int j=0;j<5;j++){
    pack_t p=selected_packs[j];
    int v=pack_get_tile(p);
    bytes[198+j*2]=pack_get_type(p);
    bytes[199+j*2]=((v>>4)-1)*9+(v&15)-1;
  }
  return total;
}
