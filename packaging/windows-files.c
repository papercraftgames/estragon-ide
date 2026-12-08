/* Win32 same-volume publication glue for the Godot host. */
#include <windows.h>
#include <wchar.h>

int wmain(int argc, wchar_t **argv)
{
    if (argc != 4)
        return 2;
    DWORD flags = MOVEFILE_WRITE_THROUGH;
    if (wcscmp(argv[1], L"replace") == 0)
        flags |= MOVEFILE_REPLACE_EXISTING;
    else if (wcscmp(argv[1], L"publish") != 0)
        return 2;

    return MoveFileExW(argv[2], argv[3], flags) ? 0 : 1;
}
