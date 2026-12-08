/* Win32 same-volume publication glue for the Godot host. */
#include <windows.h>
#include <shellapi.h>

void WINAPI entry(void)
{
    int argc;
    wchar_t **argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    if (!argv || argc != 4)
        ExitProcess(2);

    DWORD flags = MOVEFILE_WRITE_THROUGH;
    if (lstrcmpW(argv[1], L"replace") == 0)
        flags |= MOVEFILE_REPLACE_EXISTING;
    else if (lstrcmpW(argv[1], L"publish") != 0)
        ExitProcess(2);

    BOOL moved = MoveFileExW(argv[2], argv[3], flags);
    LocalFree(argv);
    ExitProcess(moved ? 0 : 1);
}
