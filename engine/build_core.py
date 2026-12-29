"""Rebuild the tiny offline scorer with Zig 0.13.0. No network access needed."""
import base64, os, pathlib, shutil, subprocess, tempfile
base=pathlib.Path(__file__).resolve().parent
src=base/'upstream'
assets=base.parent/'assets'
zig=os.getenv('ZIG') or shutil.which('zig') or str(base.parent/'.tools/wasm/ziglang/zig')
def replace(s,old,new,n=1):
    assert s.count(old)==n,old
    return s.replace(old,new)
with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d)
    for name in ('tile.h','fan_calculator.h','fan_calculator.cpp'):
        shutil.copy(src/name,p/name)
    shutil.copy(base/'bridge.cpp',p/'bridge.cpp')
    # Adapt the older scoring schedule to the WMO Green Book (2021).
    h=(p/'fan_calculator.h').read_text()
    h=replace(h,'6, 6, 6, 6, 6, 6, 6,','6, 6, 6, 6, 6, 8, 6,')
    h=replace(h,'    , 5\n','    , 6\n')
    (p/'fan_calculator.h').write_text(h)
    s=(p/'fan_calculator.cpp').read_text()
    s=replace(s,'std::sort(','tiny_sort(',5)
    s=replace(s,'namespace mahjong {','namespace mahjong {\nstatic pack_t selected_packs[5];')
    s=replace(s,'selected_fan_table = &current_table;','selected_fan_table = &current_table; std::memcpy(selected_packs,result.divisions[i].packs,sizeof(selected_packs));',2)
    s=replace(s,'if (fan_table[ALL_GREEN]) {\n        fan_table[HALF_FLUSH] = 0;', 'if (fan_table[ALL_GREEN]) {')
    s=replace(s,'fan_table[DOUBLE_PUNG] = 0;  // 通行计法不计双同刻','')
    s=replace(s,'if (fan_table[FOUR_PURE_SHIFTED_PUNGS]) {','if (fan_table[FOUR_PURE_SHIFTED_PUNGS]) {\n        fan_table[PUNG_OF_TERMINALS_OR_HONORS] = 0;')
    s=replace(s,'''        if (fan_table[FULLY_CONCEALED_HAND]) {
            fan_table[FULLY_CONCEALED_HAND] = 0;
            fan_table[SELF_DRAWN] = 1;
        }''','')
    s=replace(s,'''static void adjust_by_win_flag_4_special_form(wind_t seat_wind, win_flag_t win_flag, fan_table_t &fan_table) {
    adjust_by_win_flag(win_flag, fan_table);''','''static void adjust_by_win_flag_4_special_form(wind_t seat_wind, win_flag_t win_flag, fan_table_t &fan_table) {
    adjust_by_win_flag(win_flag, fan_table);
    if (win_flag & WIN_FLAG_SELF_DRAWN) {
        fan_table[SELF_DRAWN]=0;
        fan_table[FULLY_CONCEALED_HAND]=1;
    }''')
    s=replace(s,'''    adjust_by_win_flag_4_special_form(seat_wind, win_flag, fan_table);

    return true;
}

// 从番表''','''    fan_table[PUNG_OF_TERMINALS_OR_HONORS]=0;
    adjust_by_win_flag_4_special_form(seat_wind, win_flag, fan_table);

    return true;
}

// 从番表''')
    # Don't attempt a numbered-suit 9 Gates lookup for an honor tile.
    s=replace(s,'|| calculate_nine_gates_fan(standing_table, win_tile, calculate_param->seat_wind, win_flag, tmp_table))',
       '|| (win_tile<TILE_E && calculate_nine_gates_fan(standing_table, win_tile, calculate_param->seat_wind, win_flag, tmp_table)))')
    (p/'fan_calculator.cpp').write_text(s)
    subprocess.run([zig,'c++','-target','wasm32-wasi','-std=c++17','-DNDEBUG','-fno-exceptions','-fno-rtti','-Oz','-mbulk-memory','-c','bridge.cpp','-o','fan.o'],cwd=p,check=True)
    subprocess.run([zig,'cc','-target','wasm32-wasi','-nostdlib','-Wl,--no-entry','-Wl,--export=buffer','-Wl,--export=score','-Wl,--strip-all','fan.o','-o','fan.wasm'],cwd=p,check=True)
    data=base64.b64encode((p/'fan.wasm').read_bytes()).decode('ascii')
    (assets/'mcr-core.js').write_text('/* Embedded mahjong-algorithm. See mcr-LICENSE.txt and engine/build_core.py. */\n'+
        'globalThis.JadeModule=Uint8Array.from(atob("'+data+'"),c=>c.charCodeAt(0));\n')
    shutil.copy(src/'LICENSE',assets/'mcr-LICENSE.txt')
    print('WASM bytes', (p/'fan.wasm').stat().st_size)

