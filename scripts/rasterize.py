"""Rasterize an unchanged game draw through the system SVG engine."""
import ctypes as C
import sys
from PIL import Image, ImageStat
rsvg=C.CDLL('librsvg-2.so.2'); cairo=C.CDLL('libcairo.so.2');gobject=C.CDLL('libgobject-2.0.so.0')
rsvg.rsvg_handle_new_from_file.argtypes=[C.c_char_p,C.c_void_p];rsvg.rsvg_handle_new_from_file.restype=C.c_void_p
rsvg.rsvg_handle_render_cairo.argtypes=[C.c_void_p,C.c_void_p];rsvg.rsvg_handle_render_cairo.restype=C.c_int
cairo.cairo_image_surface_create.argtypes=[C.c_int,C.c_int,C.c_int];cairo.cairo_image_surface_create.restype=C.c_void_p
cairo.cairo_create.argtypes=[C.c_void_p];cairo.cairo_create.restype=C.c_void_p
cairo.cairo_surface_write_to_png.argtypes=[C.c_void_p,C.c_char_p]
cairo.cairo_destroy.argtypes=[C.c_void_p];cairo.cairo_surface_destroy.argtypes=[C.c_void_p];gobject.g_object_unref.argtypes=[C.c_void_p]
handle=rsvg.rsvg_handle_new_from_file(sys.argv[1].encode(),None)
if not handle: raise RuntimeError('SVG load failed')
surface=cairo.cairo_image_surface_create(0,1280,720);context=cairo.cairo_create(surface)
if not rsvg.rsvg_handle_render_cairo(handle,context): raise RuntimeError('SVG render failed')
cairo.cairo_surface_write_to_png(surface,(sys.argv[2]+'.png').encode())
im=Image.open(sys.argv[2]+'.png').convert('RGB');im.save(sys.argv[2],quality=90,optimize=True)
assert im.size==(1280,720)
assert min(ImageStat.Stat(im).stddev)>20
cairo.cairo_destroy(context);cairo.cairo_surface_destroy(surface);gobject.g_object_unref(handle)
