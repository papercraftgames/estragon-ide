/* Win32 same-volume publication glue for the Godot host. */
#include <windows.h>
#include <shellapi.h>

static DWORD running(const wchar_t *value)
{
    DWORD pid = 0;
    while (*value) {
        if (*value < L'0' || *value > L'9' || pid > 214748364)
            return 2;
        pid = pid * 10 + (*value++ - L'0');
    }
    if (!pid || pid > 2147483647)
        return 2;

    HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
    if (!process)
        return GetLastError() == ERROR_INVALID_PARAMETER ? 1 : 2;

    DWORD code;
    BOOL read = GetExitCodeProcess(process, &code);
    CloseHandle(process);
    return read ? (code == STILL_ACTIVE ? 0 : 1) : 2;
}

void WINAPI entry(void)
{
    int argc;
    wchar_t **argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    if (!argv)
        ExitProcess(2);
    if (argc == 3 && lstrcmpW(argv[1], L"running") == 0)
        ExitProcess(running(argv[2]));
    if (argc != 4)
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
